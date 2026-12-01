export const dynamic = "force-static";
/* خريطة الموقع لجوجل: كل الصفحات العامة باللغتين + صفحة لكل سهم */
import { getAllTickers, DATA_AS_OF } from "@/lib/demo-data";
import { SITE_URL } from "@/lib/i18n";

export default function sitemap() {
  const pages = ["", "/market", "/advisor", "/about", ...getAllTickers().map((t) => `/stocks/${t}`)];
  return pages.flatMap((p) =>
    ["ar", "en"].map((lang) => ({
      url: `${SITE_URL}/${lang}${p}`,
      lastModified: new Date(DATA_AS_OF),
      changeFrequency: p.startsWith("/stocks") || p === "/market" ? "daily" : "weekly",
      priority: p === "" ? 1 : p.startsWith("/stocks") ? 0.7 : 0.8,
      alternates: { languages: { ar: `${SITE_URL}/ar${p}`, en: `${SITE_URL}/en${p}` } },
    }))
  );
}
