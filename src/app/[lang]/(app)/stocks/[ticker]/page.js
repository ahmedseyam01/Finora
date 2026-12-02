/*
  صفحة السهم: /ar/stocks/COMI
  - بتتعمل مسبقاً لكل الأسهم (generateStaticParams) => سريعة ومفهرسة
  - عنوان ووصف خاص بكل سهم + بيانات منظمة (JSON-LD) لجوجل
*/
import { notFound } from "next/navigation";
import { getAllTickers, getStock } from "@/lib/demo-data";
import { getDictionary, translate, SITE_URL } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import StockView from "@/components/views/stock-view";

// أي سهم مش في القائمة => 404 حقيقي (مش صفحة "غير موجود" بكود 200)
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllTickers().map((ticker) => ({ ticker }));
}

export async function generateMetadata({ params }) {
  const { lang, ticker } = await params;
  const s = getStock(ticker);
  if (!s) return {};
  const d = getDictionary(lang);
  const vars = { name: s.name[lang], ticker: s.ticker };
  return pageMetadata(lang, `/stocks/${s.ticker}`, translate(d, "meta.stockTitle", vars), translate(d, "meta.stockDescription", vars));
}

export default async function StockPage({ params }) {
  const { lang, ticker } = await params;
  const s = getStock(ticker);
  if (!s) notFound();
  const d = getDictionary(lang);
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Corporation",
      name: s.name[lang],
      alternateName: s.name[lang === "ar" ? "en" : "ar"],
      tickerSymbol: `EGX:${s.ticker}`,
      url: `${SITE_URL}/${lang}/stocks/${s.ticker}`,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Finora", item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: d.stock.crumbMarket, item: `${SITE_URL}/${lang}/market` },
        { "@type": "ListItem", position: 3, name: s.ticker, item: `${SITE_URL}/${lang}/stocks/${s.ticker}` },
      ],
    },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <StockView ticker={s.ticker} />
    </>
  );
}
