import type { Metadata } from "next";
import Link from "next/link";
import { Loupe } from "@/components/loupe";
import { PageTitle } from "@/components/page-title";
import { ScrollMark } from "@/components/scroll-mark";
import { getSite, pageMeta } from "@/lib/i18n";
import { nameLang } from "@/lib/names";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params, s = getSite(lang);
  return pageMeta(lang, "/ventures", s.ventures.title, s.meta.ventures);
}
const big = "text-[clamp(2.2rem,3.5vw,3.5rem)]";

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const v = getSite(lang).ventures;
  return (
    <>
      <PageTitle lang={lang} title={v.title} trail={[{ label: v.title }]} />
      <ScrollMark />
      <div className="focus-in px-5 pt-8 pb-40 lg:ms-[17vw] lg:w-[54vw] lg:px-0 lg:pt-36">
        <p className="font-display text-[clamp(2.4rem,4.6vw,4.6rem)] leading-tight font-bold uppercase">{v.lead}</p>
        <p className="mt-4 max-w-[56ch]">{v.intro}</p>

        <ul className="mt-12">
          {v.items.map((x, i) => (
            <li key={x.title} className="grid items-center gap-x-12 gap-y-6 border-t border-line py-12 sm:grid-cols-[13rem_minmax(0,1fr)] sm:even:grid-cols-[minmax(0,1fr)_13rem]">
              <Loupe src={x.img} className={`max-sm:max-w-40 ${i % 2 ? "sm:order-last" : ""}`} />
              <div>
                <p><span className="chip">{x.status}</span></p>
                <h2 lang={nameLang(x.title)} className={`mt-3 ${big}`}>{x.title}</h2>
                <p className="mt-3">{x.text}</p>
                {x.href && <Link href={`/${lang}${x.href}`} className="btn mt-5">{x.link}</Link>}
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-16">
          <h2 className={big}>{v.growthTitle}</h2>
          <p className="mt-3">{v.growthText}</p>
          <ol className="mt-8 grid gap-1.5">
            {v.questions.map(([q, a], i) => (
              <li key={q} className="box grid items-baseline gap-x-6 p-5 sm:grid-cols-[1fr_1fr]" style={{ marginInlineStart: `calc(${i} * clamp(0rem, 2.2vw, 2.4rem))` }}>
                <h3 className="text-2xl">{q}</h3><p className="text-sm text-dim">{a}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-24">
          <div className="rounded-md bg-panel px-6 py-10 sm:px-10 sm:py-14">
            <h2 className="font-mono text-base font-medium normal-case">{v.manifestoTitle}</h2>
            <div className="mt-6 grid gap-4 font-display text-[clamp(1.8rem,3.2vw,3.2rem)] leading-tight font-bold uppercase">
              {v.manifesto.map((m, i) => <p key={m} className={["", "sm:ms-[8%]", "sm:ms-[16%]"][i]}>{m}</p>)}
            </div>
          </div>
          <div className="mt-8 grid gap-4 sm:ms-[24%]">{v.manifestoText.map((m) => <p key={m}>{m}</p>)}</div>
          <p className="mt-10 font-display text-[clamp(1.5rem,2.3vw,2.3rem)] leading-tight font-bold uppercase sm:ms-[24%]"><span className="block text-dim">{v.manifestoEnd[0]}</span>{v.manifestoEnd[1]}</p>
        </section>
      </div>
    </>
  );
}
