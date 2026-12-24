import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { ScrollMark } from "@/components/scroll-mark";
import { WorkIndex } from "@/components/work-index";
import { getSite, pageMeta } from "@/lib/i18n";
import { categories, getAllWork } from "@/lib/work";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params, s = getSite(lang);
  return pageMeta(lang, "/work", s.nav[1].label, s.meta.work);
}
const pictures: Record<string, string> = { dermacare: "derma", "diabetic-retinopathy": "retina", focustrack: "focus", zed: "zed", "multi-agent-platform": "agents" };

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang), title = s.nav[1].label;
  return (
    <>
      <PageTitle lang={lang} title={title} trail={[{ label: title }]} />
      <ScrollMark />
      <div className="focus-in px-5 pt-8 pb-40 lg:ms-[17vw] lg:w-[54vw] lg:px-0 lg:pt-36">
        <p className="font-display text-[clamp(1.9rem,3.2vw,3.2rem)] leading-tight font-bold uppercase">{s.work.intro}</p>
        <p className="mt-4 mb-8 max-w-[60ch]">{s.work.text}</p>
        <WorkIndex lang={lang} cats={categories} s={{ ui: s.ui, work: s.work, category: s.category }} archive={s.archive}
          items={getAllWork(lang).map((w) => ({ title: w.title, summary: w.summary, status: s.status[w.status], cats: w.categories, href: `/${lang}/work/${w.slug}`, img: `/img/glass/${pictures[w.slug]}.webp` }))} />
      </div>
    </>
  );
}
