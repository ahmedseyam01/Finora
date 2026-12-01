// تسجيل الخروج: بيمسح cookie الجلسة
import { NextResponse } from "next/server";
import { endSession, getQuota } from "@/lib/server/auth";

export async function POST(request) {
  // بعد الخروج المستخدم بيرجع زائر، فبنرجّع رصيد الزائر بتاعه
  const guest = await getQuota({ headers: request.headers, nextUrl: request.nextUrl, cookies: { get: (n) => (n === "finora_session" ? undefined : request.cookies.get(n)) } });
  const res = NextResponse.json({ user: null, quota: guest.quota });
  endSession(res);
  return res;
}
