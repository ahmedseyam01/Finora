import AdvisorView from "@/components/views/advisor-view";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/advisor", d.advisorTitle, d.advisorDescription);
}

export default function Page() {
  return <AdvisorView />;
}
