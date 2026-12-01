/*
  تسجيل الدخول والجلسات وعداد أسئلة المستشار (على السيرفر)
  - الباسورد بيتخزن hash بـ scrypt + salt، عمره ما بيتخزن أو يتبعت كنص
  - الجلسة cookie موقّعة (HMAC) و httpOnly، فالـ JavaScript في المتصفح مايقدرش يقراها أو يعدّلها
  - عداد الزائر مربوط بـ cookie موقّعة + الـ IP (متخزن كـ hash)، فمسح بيانات المتصفح أو نافذة متخفية مش بيرجّع الأسئلة
*/
import crypto from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { promisify } from "node:util";
import { DATA_DIR, readDb, withDb } from "./db";

const scrypt = promisify(crypto.scrypt);

export const GUEST_LIMIT = 2; // الزائر: سؤالين بس
export const USER_LIMIT = 20; // المستخدم المسجل: 20 سؤال في الشهر
const SESSION_COOKIE = "finora_session";
const GUEST_COOKIE = "finora_guest";
const SESSION_DAYS = 30;

// ---------- المفتاح السري ----------
// من AUTH_SECRET لو موجود، وإلا بيتعمل مرة واحدة ويتحفظ في .data/secret
let secretPromise;
function getSecret() {
  if (process.env.AUTH_SECRET) return Promise.resolve(process.env.AUTH_SECRET);
  secretPromise ??= (async () => {
    const file = path.join(DATA_DIR, "secret");
    try {
      return (await fs.readFile(file, "utf8")).trim();
    } catch {
      const s = crypto.randomBytes(32).toString("hex");
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(file, s, { flag: "wx" }).catch(() => {});
      return (await fs.readFile(file, "utf8")).trim();
    }
  })();
  return secretPromise;
}

// ---------- توقيع البيانات ----------
export async function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const mac = crypto.createHmac("sha256", await getSecret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export async function unsign(token) {
  if (!token || !token.includes(".")) return null;
  const [body, mac] = token.split(".");
  const expected = crypto.createHmac("sha256", await getSecret()).update(body).digest("base64url");
  const a = Buffer.from(mac), b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (data.exp && Date.now() > data.exp) return null;
    return data;
  } catch {
    return null;
  }
}

// ---------- الباسورد ----------
async function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const key = await scrypt(password, salt, 64);
  return { salt, hash: key.toString("hex") };
}

async function checkPassword(password, user) {
  const { hash } = await hashPassword(password, user.salt);
  const a = Buffer.from(hash, "hex"), b = Buffer.from(user.hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// ---------- أدوات ----------
const monthKey = () => new Date().toISOString().slice(0, 7);
const publicUser = (u) => ({ name: u.name, email: u.email });
export const normalizeEmail = (e) => String(e || "").trim().toLowerCase();
export const validEmail = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254;

function cookieOptions(request, maxAgeDays) {
  return {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: request.nextUrl.protocol === "https:",
    maxAge: maxAgeDays * 24 * 60 * 60,
  };
}

// الـ IP بيتخزن hash بس (مش العنوان نفسه)
// بناخد آخر قيمة في x-forwarded-for لأنها اللي السيرفر نفسه بيضيفها، أما الأولى فالعميل يقدر يزوّرها
async function ipKey(request) {
  const ip = (request.headers.get("x-forwarded-for") || "").split(",").map((x) => x.trim()).filter(Boolean).pop() || request.headers.get("x-real-ip") || "";
  if (!ip) return null;
  return crypto.createHmac("sha256", await getSecret()).update(`ip:${ip}`).digest("hex").slice(0, 32);
}

// ---------- الجلسة ----------
export async function getSessionUser(request) {
  const data = await unsign(request.cookies.get(SESSION_COOKIE)?.value);
  if (!data?.email) return null;
  const db = await readDb();
  const u = db.users[data.email];
  // لو الحساب اتغير الباسورد بتاعه بعد الجلسة دي، الجلسة تبقى ملغية
  if (!u || u.sessionVersion !== data.v) return null;
  return u;
}

export async function startSession(request, response, user) {
  const token = await sign({ email: user.email, v: user.sessionVersion, exp: Date.now() + SESSION_DAYS * 864e5 });
  response.cookies.set(SESSION_COOKIE, token, cookieOptions(request, SESSION_DAYS));
}

export function endSession(response) {
  response.cookies.set(SESSION_COOKIE, "", { path: "/", maxAge: 0 });
}

// ---------- الحسابات ----------
export async function createUser({ name, email, password, data }) {
  const { salt, hash } = await hashPassword(password);
  return withDb((db) => {
    if (db.users[email]) return { error: "exists" };
    // data = بيانات الزائر اللي كانت في المتصفح (بعد التنظيف)، علشان مايضيعش شغله لما يعمل حساب
    const u = { name, email, salt, hash, sessionVersion: 1, createdAt: new Date().toISOString(), questions: { month: monthKey(), count: 0 }, data: data || {} };
    db.users[email] = u;
    return { user: u };
  });
}

export async function verifyUser(email, password) {
  const db = await readDb();
  const u = db.users[email];
  if (!u) {
    await hashPassword(password); // نفس الوقت تقريباً سواء الحساب موجود أو لأ
    return null;
  }
  return (await checkPassword(password, u)) ? u : null;
}

// ---------- بيانات الحساب (المعاملات، الأهداف، الملف، المتابعة) ----------
export async function getUserData(email) {
  const db = await readDb();
  return db.users[email]?.data || {};
}

// بيدمج الحقول اللي اتبعتت بس (المعاملات مثلاً) من غير ما يمسح الباقي
export function saveUserData(email, patch) {
  return withDb((db) => {
    const u = db.users[email];
    if (!u) return null;
    u.data = { ...(u.data || {}), ...patch, updatedAt: new Date().toISOString() };
    return u.data;
  });
}

// ---------- محاولات الدخول الغلط (في الذاكرة) ----------
const failures = new Map();
const WINDOW = 15 * 60 * 1000;
export function tooManyFailures(key) {
  const f = failures.get(key);
  return !!f && Date.now() - f.first < WINDOW && f.count >= 10;
}
export function recordFailure(key) {
  const f = failures.get(key);
  if (!f || Date.now() - f.first >= WINDOW) failures.set(key, { first: Date.now(), count: 1 });
  else f.count += 1;
}
export function clearFailures(key) {
  failures.delete(key);
}

// ---------- عداد أسئلة المستشار ----------
async function guestId(request) {
  const data = await unsign(request.cookies.get(GUEST_COOKIE)?.value);
  return data?.id || null;
}

export function userQuota(user) {
  const used = user.questions?.month === monthKey() ? user.questions.count : 0;
  return { limit: USER_LIMIT, left: Math.max(0, USER_LIMIT - used) };
}

export async function getQuota(request) {
  const user = await getSessionUser(request);
  if (user) return { user: publicUser(user), quota: userQuota(user) };
  const db = await readDb();
  const gid = await guestId(request);
  const ip = await ipKey(request);
  const used = Math.max(gid ? db.guests[gid] || 0 : 0, ip ? db.ips[ip] || 0 : 0);
  return { user: null, quota: { limit: GUEST_LIMIT, left: Math.max(0, GUEST_LIMIT - used) } };
}

// بيخصم سؤال لو فيه رصيد. بيرجّع { ok, left, limit } ولو زائر جديد بيرجّع cookie يتحط في الرد
export async function consumeQuestion(request) {
  const user = await getSessionUser(request);
  if (user) {
    return withDb((db) => {
      const u = db.users[user.email];
      if (u.questions?.month !== monthKey()) u.questions = { month: monthKey(), count: 0 };
      if (u.questions.count >= USER_LIMIT) return { ok: false, left: 0, limit: USER_LIMIT, owner: `u:${u.email}` };
      u.questions.count += 1;
      return { ok: true, left: USER_LIMIT - u.questions.count, limit: USER_LIMIT, owner: `u:${u.email}` };
    });
  }
  let gid = await guestId(request);
  let newCookie = null;
  if (!gid) {
    gid = crypto.randomUUID();
    newCookie = await sign({ id: gid });
  }
  const ip = await ipKey(request);
  const result = await withDb((db) => {
    const used = Math.max(db.guests[gid] || 0, ip ? db.ips[ip] || 0 : 0);
    if (used >= GUEST_LIMIT) return { ok: false, left: 0, limit: GUEST_LIMIT };
    db.guests[gid] = (db.guests[gid] || 0) + 1;
    if (ip) db.ips[ip] = (db.ips[ip] || 0) + 1;
    return { ok: true, left: GUEST_LIMIT - (used + 1), limit: GUEST_LIMIT };
  });
  return { ...result, newCookie, owner: `g:${gid}` };
}

// مين اللي بيطلب دلوقتي (حساب أو زائر)، علشان الـ token بتاع "اشرح أكتر" يشتغل لصاحبه بس
export async function currentOwner(request) {
  const user = await getSessionUser(request);
  if (user) return `u:${user.email}`;
  const gid = await guestId(request);
  return gid ? `g:${gid}` : null;
}

export function setGuestCookie(request, response, value) {
  if (value) response.cookies.set(GUEST_COOKIE, value, cookieOptions(request, 365));
}

export { publicUser };
