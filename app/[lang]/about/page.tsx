import type { Metadata } from "next";
import Link from "next/link";
import { Film } from "@/components/film";
import { Loupe } from "@/components/loupe";
import { PageTitle } from "@/components/page-title";
import { getSite, pageMeta } from "@/lib/i18n";
import { nameLang } from "@/lib/names";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params, s = getSite(lang);
  return pageMeta(lang, "/about", s.nav[0].label, s.meta.about);
}
const big = "text-[clamp(2.4rem,3.5vw,3.5rem)]";

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang), a = s.about;
  return (
    <>
      <PageTitle lang={lang} title={s.ui.meet} trail={[{ label: s.nav[0].label }]} />
      <div className="focus-in mx-5 mt-5 h-[23rem] lg:fixed lg:start-10 lg:top-[17svh] lg:m-0 lg:h-[62svh] lg:w-[min(28vw,46svh)] *:h-full">
        <Film frames={a.film} label={a.filmLabel} />
      </div>
      <div className="px-5 pt-8 pb-40 lg:ms-[37.5vw] lg:w-[40vw] lg:px-0 lg:pt-[17svh]">
        <section className="focus-in" style={{ "--d": 1 } as React.CSSProperties}>
          <p>{a.lead}</p>
          <h2 className={big}>{a.title}</h2>
          <p lang="en" className="mt-3 font-medium">{s.role}</p>
          <div className="mt-4 grid gap-4">{a.text.map((p) => <p key={p}>{p}</p>)}</div>
        </section>

        <section className="mt-20">
          <p>{a.rolesLead}</p>
          <h2 className={big}>{a.rolesTitle}</h2>
          <ul className="mt-6">{a.roles.map(([what, proof]) => <li key={what} className="grid gap-x-6 gap-y-1 border-t border-line py-5 sm:grid-cols-[2fr_3fr]"><h3 className="text-[clamp(1.4rem,1.7vw,1.7rem)] leading-tight">{what}</h3><p className="text-sm">{proof}</p></li>)}</ul>
        </section>

        <section className="mt-20">
          <p>{a.contrastsLead}</p>
          <h2 className={big}>{a.contrastsTitle}</h2>
          <ul className="mt-8 grid gap-9">
            {a.contrasts.map(([x, y, why]) => (
              <li key={x}>
                <h3 className="relative grid grid-cols-2 overflow-hidden rounded-md border border-line text-[clamp(1.25rem,2vw,1.9rem)]">
                  <span className="bg-panel py-3 pe-7 text-end">{x}</span>
                  <span aria-hidden className="absolute start-1/2 top-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-fill font-mono text-lg leading-none font-medium text-on-fill">×</span>
                  <span className="bg-bg py-3 ps-7">{y}</span>
                </h3>
                <p className="mt-3 text-sm text-dim">{why}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <p>{a.fieldsLead}</p>
          <h2 className={big}>{a.fieldsTitle}</h2>
          <ul className="mt-8 grid gap-10">
            {s.fields.map((f) => (
              <li key={f.name}>
                <h3 className="font-mono text-base font-medium normal-case">{f.name}</h3>
                <p className="mt-1 text-dim">{f.why}</p>
                <ul className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">{f.tools.split(", ").map((t) => <li key={t} lang="en" className="box flex min-h-10 items-center px-3 text-sm leading-tight first-letter:uppercase">{t}</li>)}</ul>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <h2 className={big}>{a.experience}</h2>
          <ul className="mt-6">
            {s.experience.map((e) => (
              <li key={e.place} className="grid grid-cols-[5.5rem_minmax(0,1fr)] gap-x-5 border-t border-line py-7 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-7">
                <Loupe src={e.img} />
                <div>
                  <h3 lang={nameLang(e.place)} className="text-2xl">{e.place}</h3>
                  <p className="text-sm text-dim">{e.where}</p>
                  {e.when && <p className="mt-1 text-sm">{e.when}</p>}
                  <p className="mt-2 max-sm:text-sm">{e.what}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className={big}>{a.education}</h2>
          <ul className="mt-6">{s.education.map((e) => <li key={e.place} className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line py-5"><h3 className="text-2xl" lang="tr">{e.place}</h3><p className="text-sm">{e.when}</p><p className="w-full">{e.what}</p></li>)}</ul>
          <h3 className="mt-10 text-2xl">{a.certificates}</h3>
          <ul className="mt-3 grid gap-2.5 text-sm">{s.certificates.map((c) => <li key={c}>{c}</li>)}</ul>
          <h3 className="mt-10 text-2xl">{a.languages}</h3>
          <ul className="mt-3 flex flex-wrap gap-1.5">{s.languages.map((c) => <li key={c} className="chip">{c}</li>)}</ul>
        </section>

        <section className="mt-20">
          <p>{a.methodLead}</p>
          <h2 className={big}>{a.methodTitle}</h2>
          <ol className="mt-6">{s.method.map((m) => <li key={m.name} className="border-t border-line py-5 sm:grid sm:grid-cols-[8rem_1fr]"><h3 className="text-2xl">{m.name}</h3><div><p className="font-medium">{m.line}</p><p className="mt-1 text-dim">{m.example}</p></div></li>)}</ol>
        </section>

        <section className="mt-20">
          <p>{a.quoteLead}</p>
          <blockquote className="font-display text-[clamp(1.9rem,2.7vw,2.7rem)] leading-tight font-bold uppercase">{a.quote}</blockquote>
          <p className="mt-5">{a.beyond}</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href={`/${lang}/contact`} className="btn">{a.toContact}</Link><Link href={`/${lang}/journey`} className="btn">{a.toJourney}</Link></div>
        </section>
      </div>
    </>
  );
}
