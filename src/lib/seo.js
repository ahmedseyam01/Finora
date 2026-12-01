/*
  مساعد SEO: بيرجع title و description و canonical و hreflang لكل صفحة
  مثال: pageMetadata("ar", "/market", "عنوان", "وصف")
*/
import { SITE_URL } from "./i18n";

export function pageMetadata(lang, path, title, description, extra = {}) {
  return {
    title,
    description,
    alternates: {
      canonical: `${SITE_URL}/${lang}${path}`,
      languages: {
        ar: `${SITE_URL}/ar${path}`,
        en: `${SITE_URL}/en${path}`,
        "x-default": `${SITE_URL}/ar${path}`,
      },
    },
    openGraph: { title, description, url: `${SITE_URL}/${lang}${path}` },
    ...extra,
  };
}

// صفحات خاصة بالمستخدم (محفظة، أهداف...) مش محتاجين جوجل يأرشفها
export const PRIVATE_ROBOTS = { robots: { index: false, follow: true } };
