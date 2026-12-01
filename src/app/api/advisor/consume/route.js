// خصم سؤال من رصيد المستشار: POST
// الرد مش بيظهر في الواجهة غير لو السيرفر وافق هنا
import { NextResponse } from "next/server";
import { consumeQuestion, setGuestCookie } from "@/lib/server/auth";

export async function POST(request) {
  const { newCookie, ...result } = await consumeQuestion(request);
  const res = NextResponse.json(result, { status: result.ok ? 200 : 429 });
  setGuestCookie(request, res, newCookie);
  return res;
}
