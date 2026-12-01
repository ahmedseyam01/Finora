import PortfolioView from "@/components/views/portfolio-view";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, PRIVATE_ROBOTS } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/portfolio", d.portfolioTitle, d.homeDescription, PRIVATE_ROBOTS);
}

export default function Page() {
  return <PortfolioView />;
}
