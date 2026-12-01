/*
  سؤال المستشار: POST { question, depth, lang, transactions, goals }  أو  { followToken, depth, lang, ... }
  - السؤال الجديد بيخصم من الرصيد الأول، ولو مفيش رصيد مفيش رد خالص
  - "اشرح أكتر / أبسط" محتاج followToken موقّع من السيرفر لنفس السؤال ولنفس الشخص،
    ومش بيخصم، بس بيشتغل طول ما لسه فيه رصيد
*/
import { NextResponse } from "next/server";
import { consumeQuestion, currentOwner, getQuota, getSessionUser, getUserData, setGuestCookie, sign, unsign } from "@/lib/server/auth";
import { buildAnswer } from "@/lib/server/advisor";

const FOLLOW_HOURS = 2;

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const lang = body.lang === "en" ? "en" : "ar";
  const depth = body.depth === "detailed" ? "detailed" : "short";

  let question, quota, owner, newCookie;
  if (body.followToken) {
    const data = await unsign(body.followToken);
    owner = await currentOwner(request);
    if (!data || data.kind !== "follow" || !owner || data.owner !== owner) return NextResponse.json({ error: "invalidFollow" }, { status: 403 });
    ({ quota } = await getQuota(request));
    if (quota.left <= 0) return NextResponse.json({ error: "noQuota", quota }, { status: 429 });
    question = data.q;
  } else {
    question = typeof body.question === "string" ? body.question.trim().slice(0, 500) : "";
    if (!question) return NextResponse.json({ error: "empty" }, { status: 400 });
    const result = await consumeQuestion(request);
    newCookie = result.newCookie;
    owner = result.owner;
    quota = { left: result.left, limit: result.limit };
    if (!result.ok) {
      const res = NextResponse.json({ error: "noQuota", quota }, { status: 429 });
      setGuestCookie(request, res, newCookie);
      return res;
    }
  }

  // المسجل: الرد بيتحسب من البيانات المحفوظة في حسابه، مش من اللي المتصفح بعته
  const user = await getSessionUser(request);
  const source = user ? await getUserData(user.email) : body;
  const { text, sources } = buildAnswer({ question, depth, lang, transactions: source.transactions, goals: source.goals });
  const followToken = text ? await sign({ kind: "follow", q: question, owner, exp: Date.now() + FOLLOW_HOURS * 3600e3 }) : null;
  const res = NextResponse.json({ text, sources, quota, followToken, depth });
  setGuestCookie(request, res, newCookie);
  return res;
}
