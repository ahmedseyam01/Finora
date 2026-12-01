/* صفحة السوق: عامة ومفهرسة في جوجل */
import MarketView from "@/components/views/market-view";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/market", d.marketTitle, d.marketDescription);
}

export default function MarketPage() {
  return <MarketView />;
}
