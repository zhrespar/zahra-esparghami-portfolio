import type { Metadata } from "next";
import Link from "next/link";
import { Gate } from "@/components/gate";
import { Portrait } from "@/components/portrait";
import { getSite, languages } from "@/lib/i18n";
import { nameLang } from "@/lib/names";
import { getAllWork } from "@/lib/work";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { alternates: { canonical: `/${lang}`, languages: languages("") } };
}

export default async function Home({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang);
  const t = s.ui, count = getAllWork(lang).length + s.archive.length;
  const ticker = (hidden: boolean) => (
    <ul aria-hidden={hidden || undefined} className="flex shrink-0">
      {s.ticker.map(([k, v]) => (
        <li key={k} className="flex items-center gap-3 border-e border-line px-5 whitespace-nowrap">
          <span className="rounded border border-line px-1.5 text-xs text-dim">{k}</span><span lang={nameLang(v)} className="font-display text-lg font-bold uppercase">{v}</span>
        </li>
      ))}
    </ul>
  );
  return (
    <>
      {/* On phones the figure is sized by the width. A height in svh changes in some browsers when the toolbar hides while scrolling. */}
      <div data-behind className="[--figure:min(calc(82.3vw+.5rem),34rem)] relative isolate min-h-svh pb-32 lg:h-svh lg:min-h-[38rem] lg:overflow-hidden lg:pb-0">
        <div aria-hidden className="absolute inset-0 -z-10 lg:inset-3 lg:end-1/2">
          <div className="h-(--figure) w-1/2 bg-panel max-lg:absolute max-lg:start-0 max-lg:top-20 max-lg:opacity-90 lg:h-full lg:w-full" />
        </div>

        <div className="absolute end-10 top-7 z-20 hidden w-[42%] overflow-hidden border-y border-line py-1.5 [mask-image:linear-gradient(90deg,transparent,#000_12%,#000_88%,transparent)] lg:block">
          <div className="ticker flex w-max">{ticker(false)}{ticker(true)}</div>
        </div>

        <div className="h-(--figure) pt-20 max-lg:box-content lg:absolute lg:inset-0 lg:-z-[5] lg:h-full lg:p-0">
          <Portrait alt={t.portraitAlt} />
        </div>

        <div className="px-5 pt-8 lg:absolute lg:start-[5.5%] lg:top-[47%] [@media(max-height:760px)]:lg:top-[49%] lg:-translate-y-1/2 lg:w-[25vw] lg:max-w-96 lg:p-0">
          <h1 lang="en" className="focus-in text-[clamp(3.6rem,5.3vw,6rem)] lg:text-[clamp(3.2rem,min(5.3vw,10svh),6rem)] leading-[1.08]">Zahra<br />Esparghami</h1>
          <p className="focus-in mt-3 font-display text-[clamp(1.5rem,1.95vw,2.1rem)] leading-tight font-bold uppercase" style={{ "--d": 1 } as React.CSSProperties}>{s.tagline[0]}<br />{s.tagline[1]}</p>
          <p className="focus-in mt-4 max-w-[38ch] [@media(max-height:760px)]:lg:text-sm lg:border-s lg:border-ink lg:ps-5" style={{ "--d": 2 } as React.CSSProperties}>{s.intro}</p>
          <div className="focus-in mt-7 flex flex-wrap gap-3 lg:w-max [@media(max-height:760px)]:lg:mt-5" style={{ "--d": 4 } as React.CSSProperties}>
            <Link href={`/${lang}/work`} className="btn lg:px-4 border-fill bg-fill text-on-fill hover:bg-bg hover:text-ink">{t.seeProjects}</Link>
            <Link href={`/${lang}/about`} className="btn lg:px-4">{t.meet}</Link>
          </div>
        </div>

        <div className="focus-in px-5 pt-12 lg:absolute lg:end-[6.5%] lg:top-[14%] lg:w-60 lg:p-0" style={{ "--d": 5 } as React.CSSProperties}>
          <h2 className="font-mono text-sm font-normal text-dim normal-case">{t.glance}</h2>
          <p className="mt-3 flex justify-between text-sm"><span>{t.degree}</span><span>{t.degreeYear}</span></p>
          <div aria-hidden className="mt-1.5 grid grid-cols-4 gap-1">{[0, 1, 2, 3].map((i) => <span key={i} className={`h-1 ${i < 3 ? "bg-fill" : "bg-dim"}`} />)}</div>
          <p className="mt-4 flex justify-between text-sm"><span>{t.projects}</span><span>{count}</span></p>
          <div aria-hidden className="mt-1.5 grid auto-cols-fr grid-flow-col gap-1">{Array.from({ length: count }, (_, i) => <span key={i} className="h-1 bg-fill" />)}</div>
          <ul className="mt-6 text-xs leading-relaxed text-dim">{s.now.map((n) => <li key={n} className="ps-[2ch] -indent-[2ch]">&gt; {n}</li>)}</ul>
        </div>
      </div>
      <Gate t={t} />
    </>
  );
}
