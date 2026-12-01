/* صفحة البيانات والمنهجية: بتشرح مصدر البيانات وطريقة الحساب (مهمة للشفافية و SEO) */
import { Database, Calculator, Newspaper, MessageSquareText, Scale } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { pageMetadata } from "@/lib/seo";
import { StatusBadge } from "@/components/ui";

export async function generateMetadata({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang).meta;
  return pageMetadata(lang, "/about", d.aboutTitle, d.aboutDescription);
}

export default async function AboutPage({ params }) {
  const { lang } = await params;
  const d = getDictionary(lang);
  const a = d.about;
  const blocks = [
    [Database, a.dataT, a.dataD],
    [Calculator, a.calcT, a.calcD],
    [Newspaper, a.newsT, a.newsD],
    [MessageSquareText, a.aiT, a.aiD],
    [Scale, a.regT, a.regD],
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
      <h1 className="text-4xl font-bold">{a.title}</h1>
      <p className="mt-3 text-lg text-muted">{a.sub}</p>
      <div className="mt-10 space-y-4">
        {blocks.map(([Icon, title, body]) => (
          <section key={title} className="card flex gap-5 p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-accent-soft text-accent"><Icon size={22} /></span>
            <div>
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="mt-2 leading-8 text-muted">{body}</p>
            </div>
          </section>
        ))}
        <section className="card p-6">
          <h2 className="text-xl font-bold">{d.home.statusTitle}</h2>
          <ul className="mt-4 space-y-3">
            {["supported", "contradicted", "unverified", "mixed"].map((s) => (
              <li key={s} className="flex flex-wrap items-start gap-3">
                <StatusBadge status={s} label={d.status[s]} />
                <span className="flex-1 leading-7 text-muted">{d.status[`${s}D`]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
