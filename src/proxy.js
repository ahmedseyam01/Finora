/*
  Proxy (كان اسمه middleware في الإصدارات القديمة)
  لو حد فتح رابط من غير لغة (مثلاً /market) بنحوّله لـ /ar/market أو /en/market
  حسب لغة المتصفح. الافتراضي عربي.
*/
import { NextResponse } from "next/server";

const LOCALES = ["ar", "en"];

function pickLocale(request) {
  const header = request.headers.get("accept-language") || "";
  const first = header.split(",")[0]?.trim().slice(0, 2).toLowerCase();
  return first === "en" ? "en" : "ar";
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const hasLocale = LOCALES.some((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`));
  if (hasLocale) return;
  request.nextUrl.pathname = `/${pickLocale(request)}${pathname === "/" ? "" : pathname}`;
  return NextResponse.redirect(request.nextUrl);
}

export const config = {
  // تجاهل ملفات النظام والصور و sitemap و robots
  matcher: ["/((?!_next|api|favicon.ico|icon|apple-icon|opengraph-image|sitemap.xml|robots.txt|.*\\.(?:svg|png|jpg|ico|txt|xml|webmanifest)).*)"],
};
