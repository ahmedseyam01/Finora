/* Layout الصفحات العامة: هيدر + محتوى + فوتر */
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";

export default async function SiteLayout({ children, params }) {
  const { lang } = await params;
  return (
    <>
      <SiteHeader />
      <main id="main">{children}</main>
      <SiteFooter lang={lang} />
    </>
  );
}
