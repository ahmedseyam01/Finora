export const dynamic = "force-static";
import { SITE_URL } from "@/lib/i18n";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/ar/portfolio", "/en/portfolio", "/ar/goals", "/en/goals", "/ar/profile", "/en/profile", "/ar/dashboard", "/en/dashboard"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
