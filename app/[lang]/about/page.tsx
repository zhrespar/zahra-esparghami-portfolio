import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageTitle } from "@/components/page-title";
import { getSite } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: "About", description: "Education, experience, fields of work and life beyond engineering.", alternates: { canonical: `/${(await params).lang}/about` } };
}
const big = "text-[clamp(2.4rem,3.5vw,3.5rem)]";

export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang);
  return (
    <>
      <PageTitle lang={lang} title="Meet Zahra" trail={[{ label: "About" }]} />
      <div className="focus-in scan ms-auto me-14 mt-5 aspect-[3/4] w-[44vw] max-w-64 rounded-md border border-line lg:fixed lg:start-10 lg:top-[17svh] lg:m-0 lg:h-[62svh] lg:w-auto lg:max-w-[28vw]">
        <Image src="/img/zahra-seated.webp" alt="Zahra seated in an armchair, in a dark suit and white shirt, smiling slightly" width={795} height={1060} priority sizes="(min-width:960px) 28vw, 44vw" className="h-full w-full object-cover" />
      </div>
      <div className="px-5 pt-8 pb-40 lg:ms-[37.5vw] lg:w-[40vw] lg:px-0 lg:pt-[17svh]">
        <section className="focus-in" style={{ "--d": 1 } as React.CSSProperties}>
          <p>A final-year</p>
          <h2 className={big}>Computer engineering student</h2>
          <div className="mt-4 grid gap-4">
            <p>who learns by building, and teaches along the way. My work keeps returning to one question: how can a system help a person make a better decision, and show its reasons?</p>
            <p>That question has taken me into medical images, skincare, focus, fitness and cloud architecture. I like the whole path, from messy data to the screen someone finally uses.</p>
            <p>Persian is my first language, and I work in Turkish and English. Explaining an idea clearly across languages is part of how I understand it.</p>
          </div>
        </section>

        <section className="mt-20">
          <p>Six fields I work in,</p>
          <h2 className={big}>and why</h2>
          <ul className="mt-8 grid gap-10">
            {s.fields.map((f) => (
              <li key={f.name}>
                <h3 className="font-mono text-base font-medium normal-case">{f.name}</h3>
                <p className="mt-1 text-dim">{f.why}</p>
                <ul className="mt-3 grid grid-cols-2 gap-1.5 sm:grid-cols-3">{f.tools.split(", ").map((t) => <li key={t} className="box flex min-h-10 items-center px-3 text-sm leading-tight first-letter:uppercase">{t}</li>)}</ul>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-20">
          <h2 className={big}>Experience</h2>
          <ul className="mt-6">
            {s.experience.map((e) => (
              <li key={e.place} className="border-t border-line py-6">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6"><h3 className="text-2xl">{e.place}</h3><p className="text-sm">{e.when}</p></div>
                <p className="text-sm text-dim">{e.where}</p>
                <p className="mt-2">{e.what}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="mt-14">
          <h2 className={big}>Education</h2>
          <ul className="mt-6">{s.education.map((e) => <li key={e.place} className="flex flex-wrap items-baseline justify-between gap-x-6 border-t border-line py-5"><h3 className="text-2xl">{e.place}</h3><p className="text-sm">{e.when}</p><p className="w-full">{e.what}</p></li>)}</ul>
          <div className="mt-10 grid gap-10 sm:grid-cols-2">
            <div><h3 className="text-2xl">Certificates</h3><ul className="mt-3 grid gap-1.5 text-sm">{s.certificates.map((c) => <li key={c}>{c}</li>)}</ul></div>
            <div><h3 className="text-2xl">Languages</h3><ul className="mt-3 grid gap-1.5 text-sm">{s.languages.map((c) => <li key={c}>{c}</li>)}</ul></div>
          </div>
        </section>

        <section className="mt-20">
          <p>From a question to a product,</p>
          <h2 className={big}>how I work</h2>
          <ol className="mt-6">{s.method.map((m) => <li key={m.name} className="border-t border-line py-5 sm:grid sm:grid-cols-[8rem_1fr]"><h3 className="text-2xl">{m.name}</h3><div><p className="font-medium">{m.line}</p><p className="mt-1 text-dim">{m.example}</p></div></li>)}</ol>
        </section>

        <section className="mt-20">
          <p>In my own words,</p>
          <blockquote className="font-display text-[clamp(1.9rem,2.7vw,2.7rem)] leading-tight font-bold uppercase">I don’t claim to know everything. But I learn what I don’t know faster than I polish what I do.</blockquote>
          <p className="mt-5">Away from the screen I play the piano and basketball, train regularly, and design graphics. Sport keeps finding its way into the engineering too: a smart gym, a movement-analysis app, a gym management system and a pilates store.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link href={`/${lang}/contact`} className="btn">Contact</Link><Link href={`/${lang}/journey`} className="btn">See the journey</Link></div>
        </section>
      </div>
    </>
  );
}
