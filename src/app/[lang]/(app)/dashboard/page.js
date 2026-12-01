import DashboardView from "@/components/views/dashboard-view";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata, PRIVATE_ROBOTS } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/dashboard", d.dashboardTitle, d.homeDescription, PRIVATE_ROBOTS);
}

export default function DashboardPage() {
  return <DashboardView />;
}
