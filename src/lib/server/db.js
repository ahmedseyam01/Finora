/*
  تخزين بسيط على السيرفر (ملف JSON) لحد ما تتوصل قاعدة بيانات حقيقية
  - الملف في .data/db.json (مستبعد من git)
  - كل تعديل بيتعمل بالدور (queue) علشان طلبين في نفس اللحظة مايبوظوش الملف
  - الكتابة بتروح لملف مؤقت وبعدين rename، فلو السيرفر وقع في النص الملف القديم بيفضل سليم
  لما قاعدة البيانات تجهز: غيّروا withDb و readDb بس، وباقي الكود زي ما هو.
*/
import { promises as fs } from "node:fs";
import path from "node:path";

export const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "db.json");

const empty = () => ({ users: {}, guests: {}, ips: {} });
let queue = Promise.resolve();

async function load() {
  try {
    return { ...empty(), ...JSON.parse(await fs.readFile(FILE, "utf8")) };
  } catch (e) {
    if (e.code === "ENOENT") return empty();
    throw e; // ملف بايظ: أحسن نوقف من إننا نكتب فوقه ونمسح الحسابات
  }
}

async function save(db) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmp = `${FILE}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(db, null, 2));
  await fs.rename(tmp, FILE);
}

// قراءة + تعديل + حفظ كعملية واحدة
export function withDb(fn) {
  const run = queue.then(async () => {
    const db = await load();
    const out = await fn(db);
    await save(db);
    return out;
  });
  queue = run.catch(() => {});
  return run;
}

export async function readDb() {
  await queue;
  return load();
}
