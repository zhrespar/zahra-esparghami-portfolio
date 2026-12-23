import type { Metadata } from "next";
import { PageTitle } from "@/components/page-title";
import { ScrollMark } from "@/components/scroll-mark";
import { WorkIndex } from "@/components/work-index";
import { getSite } from "@/lib/i18n";
import { categories, getAllWork } from "@/lib/work";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: "Projects", description: "AI, software, research and systems projects by Zahra Esparghami.", alternates: { canonical: `/${(await params).lang}/work` } };
}
export default async function Page({ params }: Props) {
  const { lang } = await params;
  return (
    <>
      <PageTitle lang={lang} title="Projects" trail={[{ label: "Projects" }]} />
      <ScrollMark />
      <div className="focus-in px-5 pt-8 pb-40 lg:ms-[17vw] lg:w-[54vw] lg:px-0 lg:pt-36">
        <p className="mb-8 max-w-[56ch]">Each project says what it is today: live, a prototype, research, or a design that was never deployed.</p>
        <WorkIndex cats={categories}
          items={getAllWork(lang).map((w) => ({ title: w.title, summary: w.summary, status: w.status, cats: w.categories, href: `/${lang}/work/${w.slug}`, slug: w.slug, images: w.images.map((i) => i.src) }))}
          archive={getSite(lang).archive.map((a) => ({ title: a.title, summary: a.text, cats: a.cats, href: a.href }))} />
      </div>
    </>
  );
}
