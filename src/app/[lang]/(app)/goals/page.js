import GoalsView from "@/components/views/goals-view";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, PRIVATE_ROBOTS } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/goals", d.goalsTitle, d.homeDescription, PRIVATE_ROBOTS);
}

export default function Page() {
  return <GoalsView />;
}
