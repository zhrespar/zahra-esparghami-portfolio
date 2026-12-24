import type { Metadata } from "next";
import { Picture } from "@/components/picture";
import { ChapterRail } from "@/components/chapter-rail";
import { Loupe } from "@/components/loupe";
import { PageTitle } from "@/components/page-title";
import { getSite, pageMeta } from "@/lib/i18n";
import { nameLang } from "@/lib/names";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params, s = getSite(lang);
  return pageMeta(lang, "/journey", s.story.title, s.meta.journey);
}
const roman = ["I", "II", "III", "IV", "V"];

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang), j = s.story, last = j.chapters.length - 1;
  return (
    <>
      <PageTitle lang={lang} title={j.title} trail={[{ label: j.title }]} />
      <ChapterRail label={j.chapter} titles={j.chapters.map((c) => c.title)} />
      <div className="focus-in px-5 pt-8 pb-40 lg:ms-[17vw] lg:w-[54vw] lg:px-0 lg:pt-36">
        <h2 className="text-[clamp(2.6rem,5vw,5rem)]">{j.motto}</h2>
        <p className="mt-4 max-w-[56ch]">{j.intro}</p>
        {j.chapters.map((c, i) => (
          <section key={c.title} id={`chapter-${i + 1}`} aria-labelledby={`chapter-${i + 1}-title`} className="mt-20 scroll-mt-32 lg:mt-32">
            <p className="font-medium">{j.chapter} {roman[i]}{i === last && <span className="chip ms-3">{j.plan}</span>}</p>
            <h2 id={`chapter-${i + 1}-title`} className="mt-1 text-[clamp(2.2rem,4vw,4rem)]">{c.title}</h2>
            {"motto" in c && <p className="mt-2 font-display text-2xl font-bold uppercase">{c.motto}</p>}
            <div className="mt-5 grid max-w-[60ch] gap-4 text-lg leading-relaxed">{c.text.map((t) => <p key={t}>{t}</p>)}</div>
            {c.moments.length > 0 && (
              <ol className={`mt-10 border-s ps-6 sm:ps-9 ${i === last ? "border-dashed border-ink" : "border-ink"}`}>
                {c.moments.map((m) => (
                  <li key={m.title} className="relative grid items-center gap-x-7 gap-y-4 pb-10 last:pb-0 sm:grid-cols-[minmax(0,1fr)_10rem]">
                    <span aria-hidden className={`absolute -start-6 top-1.5 size-[11px] -translate-x-1/2 sm:-start-9 rtl:translate-x-1/2 ${i === last ? "border border-ink bg-bg" : "bg-fill"}`} />
                    <div>
                      <p className="text-sm">{m.when}</p>
                      <h3 lang={nameLang(m.title)} className="mt-1 text-2xl">{m.title}</h3>
                      <p className="mt-2 max-w-prose">{m.text}</p>
                    </div>
                    {m.img && <Loupe src={m.img} className="max-sm:order-first max-sm:max-w-28" />}
                  </li>
                ))}
              </ol>
            )}
            {i === 2 && <Picture src="/img/iccsdfai-2026.webp" alt={s.research.paperAlt} width={1600} height={1288} sizes="(min-width:768px) 34rem, 90vw" className="mt-10 w-full max-w-[34rem] rounded-md border border-line" />}
          </section>
        ))}
      </div>
    </>
  );
}
