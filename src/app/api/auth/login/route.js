// تسجيل الدخول: POST { email, password }
import { NextResponse } from "next/server";
import { clearFailures, normalizeEmail, publicUser, recordFailure, startSession, tooManyFailures, userQuota, verifyUser } from "@/lib/server/auth";

export async function POST(request) {
  const body = await request.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password.slice(0, 200) : "";
  const key = `login:${email}`;
  if (tooManyFailures(key)) return NextResponse.json({ error: "tooMany" }, { status: 429 });

  const user = email && password ? await verifyUser(email, password) : null;
  if (!user) {
    recordFailure(key);
    // نفس الرسالة سواء الإيميل مش موجود أو الباسورد غلط
    return NextResponse.json({ error: "wrong" }, { status: 401 });
  }
  clearFailures(key);
  const res = NextResponse.json({ user: publicUser(user), quota: userQuota(user) });
  await startSession(request, res, user);
  return res;
}
