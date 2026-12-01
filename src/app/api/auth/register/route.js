// إنشاء حساب جديد: POST { name, email, password, consent }
import { NextResponse } from "next/server";
import { createUser, normalizeEmail, publicUser, startSession, validEmail, USER_LIMIT } from "@/lib/server/auth";
import { cleanUserData } from "@/lib/server/validate";

export async function POST(request) {
  if (+request.headers.get("content-length") > 1_000_000) return NextResponse.json({ error: "tooLarge" }, { status: 413 });
  const body = await request.json().catch(() => ({}));
  const email = normalizeEmail(body.email);
  const password = typeof body.password === "string" ? body.password : "";
  const name = String(body.name || "").trim().slice(0, 60) || email.split("@")[0];
  if (!validEmail(email) || password.length < 8 || password.length > 200) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "consent" }, { status: 400 });

  const { user, error } = await createUser({ name, email, password, data: cleanUserData(body.data) || {} });
  if (error) return NextResponse.json({ error }, { status: 409 });

  const res = NextResponse.json({ user: publicUser(user), quota: { limit: USER_LIMIT, left: USER_LIMIT } }, { status: 201 });
  await startSession(request, res, user);
  return res;
}
