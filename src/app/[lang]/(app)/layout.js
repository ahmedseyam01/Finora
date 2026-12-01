/* Layout صفحات مساحة العمل (لوحة التحكم، السوق، المحفظة...) */
import AppShell from "@/components/app-shell";
import TickerTape from "@/components/ticker-tape";
import { getDictionary } from "@/lib/i18n";

export default async function AppLayout({ children, params }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  return <AppShell ticker={<TickerTape lang={lang} label="EGX 30" />}>{children}</AppShell>;
}
