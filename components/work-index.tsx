"use client";
import Link from "next/link";
import { useState } from "react";
import { Loupe } from "@/components/loupe";
import type { Site } from "@/content/en/site";
import { nameLang } from "@/lib/names";

type Case = { title: string; summary: string; href: string; cats: string[]; status: string; img: string };

export function WorkIndex({ items, archive, cats, s }: { items: Case[]; archive: Site["archive"]; cats: readonly string[]; s: Pick<Site, "ui" | "work" | "category"> }) {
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
            </li>
          ))}
        </ul>
      </section>}
      {rest.length > 0 && (
        <section id="more" className="mt-16 scroll-mt-36">
          <h2 className={big}>{s.work.more}</h2>
          <ul className="mt-6 grid gap-x-10 xl:grid-cols-2">
            {rest.map((w) => (
              <li key={w.title} className="rise grid grid-cols-[6.5rem_minmax(0,1fr)] items-start gap-x-5 sm:grid-cols-[8rem_minmax(0,1fr)] border-t border-line py-7">
                <Loupe src={w.img} />
                <div className="min-w-0">
                  <h3 lang={nameLang(w.title)} className="text-xl">{w.title}</h3>
                  <p className="mt-1.5 text-xs text-dim">{w.status}{w.year && `, ${w.year}`}</p>
                  <p className="mt-2 text-sm">{w.text}</p>
                  <details className="group mt-2 text-sm">
                    <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-medium [&::-webkit-details-marker]:hidden"><span aria-hidden className="grid size-5 place-items-center rounded-full border border-dim leading-none transition-transform group-open:rotate-45">+</span>{s.work.details}</summary>
                    <ul className="mt-1 grid gap-2">{w.points.map((p) => <li key={p} className="ps-[2ch] -indent-[2ch]">&gt; {p}</li>)}</ul>
                    <p className="mt-3 text-dim">{w.tools}</p>
                    {w.links.length > 0 && <p className="mt-2 flex flex-wrap gap-x-4">{w.links.map((l) => <a key={l} href={l} className="link inline-flex min-h-11 items-center font-medium">{w.links.length > 1 ? l.split("/").pop()!.replace(/-$/, "") : <>{s.work.code}<span className="sr-only">: {w.title}</span></>}</a>)}</p>}
                  </details>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
