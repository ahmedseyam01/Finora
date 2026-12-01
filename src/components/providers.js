"use client";
/*
  Providers: بيلف الموقع كله بثلاث حاجات
  1) ThemeProvider  => الوضع الفاتح/الداكن (بيتحفظ في المتصفح)
  2) I18nProvider   => اللغة والنصوص، تستخدمها بـ useI18n()
  3) DemoStoreProvider => بيانات المستخدم التجريبية (المعاملات، الأهداف...) في localStorage
*/
import { ThemeProvider } from "next-themes";
import { I18nProvider } from "./i18n-client";
import { DemoStoreProvider } from "./demo-store";

export default function Providers({ lang, children }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false} disableTransitionOnChange>
      <I18nProvider lang={lang}>
        <DemoStoreProvider>{children}</DemoStoreProvider>
      </I18nProvider>
    </ThemeProvider>
  );
}
