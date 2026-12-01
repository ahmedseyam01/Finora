// مين المستخدم الحالي ورصيد أسئلة المستشار: GET
import { NextResponse } from "next/server";
import { getQuota } from "@/lib/server/auth";

export async function GET(request) {
  const data = await getQuota(request);
  return NextResponse.json(data, { headers: { "Cache-Control": "no-store" } });
}
