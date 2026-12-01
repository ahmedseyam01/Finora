/*
  الـ Layout الأساسي لكل الصفحات
  - بيحدد اللغة (lang) والاتجاه (dir) على وسم <html>
  - بيحمّل خط IBM Plex Sans Arabic (بيدعم العربي والإنجليزي)
  - بيضيف بيانات SEO العامة
*/
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import { notFound } from "next/navigation";
import "../globals.css";
import Providers from "@/components/providers";
import { LOCALES, dirOf, getDictionary, hasLocale, SITE_URL } from "@/lib/i18n";

const plex = IBM_Plex_Sans_Arabic({
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plex",
  display: "swap",
});

// الصفحات بتتعمل مسبقاً للغتين (Static) => سرعة عالية و SEO أحسن
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: d.homeTitle, template: `%s | Finora` },
    description: d.homeDescription,
    applicationName: "Finora",
    keywords: lang === "ar"
      ? ["البورصة المصرية", "أسهم", "EGX 30", "تحليل الأسهم", "مستشار مالي", "محفظة استثمارية", "أهداف مالية"]
      : ["Egyptian Exchange", "EGX 30", "Egypt stocks", "stock analysis", "AI financial advisor", "portfolio tracker"],
    openGraph: {
      type: "website",
      siteName: "Finora",
      locale: lang === "ar" ? "ar_EG" : "en_US",
      alternateLocale: lang === "ar" ? "en_US" : "ar_EG",
    },
    twitter: { card: "summary_large_image" },
    robots: { index: true, follow: true },
  };
}

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#070b09" },
    { media: "(prefers-color-scheme: light)", color: "#f4f7f4" },
  ],
};

export default async function RootLayout({ children, params }) {
  const { lang } = await params;
  if (!hasLocale(lang)) notFound();
  return (
    <html lang={lang} dir={dirOf(lang)} className={plex.variable} suppressHydrationWarning>
      <body className="min-h-dvh">
        <Providers lang={lang}>{children}</Providers>
      </body>
    </html>
  );
}
