import AuthForm from "@/components/views/auth-form";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/register", d.registerTitle, d.homeDescription);
}

export default function Page() {
  return <AuthForm mode="register" />;
}
