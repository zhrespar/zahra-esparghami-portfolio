"use client";
import Link from "next/link";
import { useState } from "react";
import { Loupe } from "@/components/loupe";
import { Shots } from "@/components/shots";
import type { Site } from "@/content/en/site";
import { nameLang } from "@/lib/names";

type Case = { title: string; summary: string; href: string; cats: string[]; status: string; img: string };

/** Pictures are filed under the address of a case study, or under the name of the glass picture. */
const key = (path: string) => path.split("/").pop()!.replace(/\.\w+$/, "");

export function WorkIndex({ lang, items, archive, cats, s }: { lang: string; items: Case[]; archive: Site["archive"]; cats: readonly string[]; s: Pick<Site, "ui" | "work" | "category"> }) {
  const [cat, setCat] = useState("All");
  const keep = (i: { cats: string[] }) => cat === "All" || i.cats.includes(cat);
  const cases = items.filter(keep), rest = archive.filter(keep);
  const big = "text-[clamp(1.9rem,2.7vw,2.7rem)]";
  return (
    <>
      <div role="group" aria-label={s.ui.filter} className="flex flex-wrap gap-2">
        {["All", ...cats].map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className="btn min-h-11 px-4 text-sm aria-pressed:bg-fill aria-pressed:text-on-fill">{s.category[c]}</button>)}
      </div>
      <p aria-live="polite" className="sr-only">{cases.length + rest.length} {s.ui.shown}</p>
      {cases.length > 0 && <section className="mt-12">
        <h2 className={big}>{s.work.cases}</h2>
        <ul className="mt-6">
          {cases.map((w) => (
            <li key={w.href} className="rise border-t border-line">
              <Link href={w.href} className="group grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-x-5 py-8 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-9">
                <Loupe src={w.img} />
                <div>
                  <h3 lang={nameLang(w.title)} className="text-[clamp(1.6rem,2.4vw,2.4rem)] decoration-2 underline-offset-8 group-hover:underline">{w.title}</h3>
                  <p className="mt-3 flex flex-wrap gap-1.5"><span className="chip border-fill bg-fill text-on-fill">{w.status}</span>{w.cats.map((c) => s.category[c]).filter((c) => c !== w.status).map((c) => <span key={c} className="chip">{c}</span>)}</p>
                  <p className="mt-3 text-sm">{w.summary}</p>
                </div>
              </Link>
              <div className="-mt-2 pb-8 sm:ps-[14.25rem]"><Shots id={key(w.href)} lang={lang} title={w.title} t={s.ui} /></div>
            </li>
          ))}
        </ul>
      </section>}
      {rest.length > 0 && (
        <section id="more" className="mt-16 scroll-mt-36">
          <h2 className={big}>{s.work.more}</h2>
          <ul className="mt-6">
            {rest.map((w) => (
              <li key={w.title} className="rise grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-x-5 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-x-9 border-t border-line py-9">
                <Loupe src={w.img} />
                <div className="min-w-0">
                  <h3 lang={nameLang(w.title)} className="text-[clamp(1.4rem,1.9vw,1.9rem)]">{w.title}</h3>
                  <p className="mt-1.5 text-xs text-dim">{w.status}{w.year && `, ${w.year}`}</p>
                  <p className="mt-2 text-sm">{w.text}</p>
                  <ul className="mt-3 grid gap-1.5 text-sm">{w.points.map((p) => <li key={p} className="ps-[2ch] -indent-[2ch]">&gt; {p}</li>)}</ul>
                  <p className="mt-3 text-sm text-dim">{w.tools}</p>
                  {w.links.length > 0 && <p className="mt-1 flex flex-wrap gap-x-4 text-sm">{w.links.map((l) => <a key={l} href={l} className="link inline-flex min-h-11 items-center font-medium">{w.links.length > 1 ? l.split("/").pop()!.replace(/-$/, "") || s.ui.visit : <>{s.work.code}<span className="sr-only">: {w.title}</span></>}</a>)}</p>}
                </div>
                <div className="col-span-2 mt-5 sm:col-span-1 sm:col-start-2"><Shots id={key(w.img)} lang={lang} title={w.title} t={s.ui} /></div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
