/*
  بيانات الحساب: المعاملات والأهداف وملف المستثمر وقائمة المتابعة والإشعارات المقروءة
  GET  => البيانات المحفوظة في الحساب
  PUT  => حفظ الحقول اللي اتبعتت بس (بعد التنظيف)
  محتاج تسجيل دخول. الزائر بياناته بتفضل في المتصفح.
*/
import { NextResponse } from "next/server";
import { getSessionUser, getUserData, saveUserData } from "@/lib/server/auth";
import { cleanUserData } from "@/lib/server/validate";

const noStore = { "Cache-Control": "no-store" };

export async function GET(request) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401, headers: noStore });
  return NextResponse.json({ data: await getUserData(user.email) }, { headers: noStore });
}

export async function PUT(request) {
  const user = await getSessionUser(request);
  if (!user) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  if (+request.headers.get("content-length") > 1_000_000) return NextResponse.json({ error: "tooLarge" }, { status: 413 });
  const patch = cleanUserData(await request.json().catch(() => null));
  if (!patch || !Object.keys(patch).length) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const data = await saveUserData(user.email, patch);
  return NextResponse.json({ data }, { headers: noStore });
}
