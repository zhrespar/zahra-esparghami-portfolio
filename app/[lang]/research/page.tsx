import type { Metadata } from "next";
import { Picture } from "@/components/picture";
import Link from "next/link";
import { Loupe } from "@/components/loupe";
import { PageTitle } from "@/components/page-title";
import { ScrollMark } from "@/components/scroll-mark";
import { getSite, pageMeta } from "@/lib/i18n";
import { nameLang } from "@/lib/names";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params, s = getSite(lang);
  return pageMeta(lang, "/research", s.research.title, s.meta.research);
}
const big = "text-[clamp(2.2rem,3.5vw,3.5rem)]";

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const r = getSite(lang).research;
  return (
    <>
      <PageTitle lang={lang} title={r.title} trail={[{ label: r.title }]} />
      <ScrollMark />
      <div className="focus-in px-5 pt-8 pb-40 lg:ms-[17vw] lg:w-[54vw] lg:px-0 lg:pt-36">
        <p className="font-display text-[clamp(2.6rem,5vw,5rem)] leading-tight font-bold uppercase">{r.lead}</p>
        <p className="mt-4 max-w-[56ch]">{r.intro}</p>

        <section className="mt-16">
          <h2 className={big}>{r.paperTitle}</h2>
          <div className="mt-6 grid overflow-hidden rounded-md border border-line md:grid-cols-2">
            <Picture src="/img/iccsdfai-2026.webp" alt={r.paperAlt} width={1600} height={1288} sizes="(min-width:768px) 28vw, 90vw" className="h-full w-full object-cover" />
            <div className="bg-panel p-6 lg:p-8">
              <h3 lang="en" className="font-mono text-lg leading-snug font-medium normal-case">{r.paper}</h3>
              <p className="mt-4 text-sm">{r.paperText}</p>
              <Link href={`/${lang}/work/diabetic-retinopathy`} className="btn mt-6">{r.paperLink}</Link>
            </div>
          </div>
        </section>

        <section className="mt-20">
          <h2 className={big}>{r.studiesTitle}</h2>
          <ul className="mt-8 grid grid-cols-2 gap-x-6 gap-y-12 sm:grid-cols-3 sm:gap-x-10">
            {r.studies.map((x) => (
              <li key={x.title}>
                <Link href={`/${lang}${x.href}`} className="group block">
                  <Loupe src={x.img} className="mx-auto max-w-48" />
                  <h3 lang={nameLang(x.title)} className="mt-5 text-xl underline-offset-4 group-hover:underline">{x.title}</h3>
                  <p className="mt-1 text-xs text-dim">{x.tag}</p>
                  <p className="mt-2 text-sm">{x.text}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <h2 className={big}>{r.eventsTitle}</h2>
          <ul className="mt-6">
            {r.events.map((x) => (
              <li key={x.title} className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-5 border-t border-line py-7 sm:grid-cols-[10rem_minmax(0,1fr)] sm:gap-x-9">
                <Loupe src={x.img} />
                <div><h3 lang={nameLang(x.title)} className="text-2xl">{x.title}</h3><p className="mt-2"><span className="chip">{x.tag}</span></p><p className="mt-2 text-sm">{x.text}</p></div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
