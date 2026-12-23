"use client";
import Image from "next/image";
import { useState } from "react";

type Entry = { year: string; kind: string; title: string; text: string; photo?: { src: string; alt: string; w: number; h: number } };

/** A solid line for what happened, a marker for today, a dashed line for plans. */
export function Journey({ past, future }: { past: Entry[]; future: { when: string; title: string; text: string }[] }) {
  const kinds = ["Everything", ...new Set(past.map((p) => p.kind))];
  const [kind, setKind] = useState(kinds[0]);
  const shown = past.filter((p) => kind === kinds[0] || p.kind === kind);
  const row = "relative pb-11 md:grid md:grid-cols-[9rem_minmax(0,1fr)]";
  return (
    <>
      <div role="group" aria-label="Filter the timeline" className="flex flex-wrap gap-2">
        {kinds.map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="btn min-h-11 px-4 text-sm aria-pressed:bg-fill aria-pressed:text-on-fill">{k}</button>)}
      </div>
      <p aria-live="polite" className="sr-only">{shown.length} moments shown</p>
      <ol className="relative mt-12 ps-8 md:ps-0">
        <span aria-hidden className="absolute inset-y-0 start-[5px] w-px bg-ink md:start-[calc(9rem+5px)]" />
        {shown.map((p, i) => (
          <li key={p.title} className={`rise ${row}`}>
            <span aria-hidden className="absolute -start-8 top-2.5 size-[11px] bg-fill md:start-36" />
            <p className="font-display text-3xl leading-none font-bold md:text-5xl">{shown[i - 1]?.year === p.year ? <span className="sr-only">{p.year}</span> : p.year}</p>
            <div className="max-md:mt-2 md:ps-10"><h2 className="text-2xl">{p.title}</h2><p className="mt-2 max-w-prose">{p.text}</p>{p.photo && <Image src={p.photo.src} alt={p.photo.alt} width={p.photo.w} height={p.photo.h} sizes="(min-width:768px) 34rem, 90vw" className="mt-5 w-full max-w-[34rem] rounded-md border border-line" />}</div>
          </li>
        ))}
      </ol>
      <p className="relative rounded-md bg-panel px-5 py-4 md:ms-36">Today: final year at Biruni University. Everything below is a plan.</p>
      <ol id="vision" className="relative ps-8 pt-11 md:ps-0">
        <span aria-hidden className="absolute inset-y-0 start-[5px] border-s border-dashed border-ink md:start-[calc(9rem+5px)]" />
        {future.map((f) => (
          <li key={f.when} className={row}>
            <span aria-hidden className="absolute -start-8 top-2.5 size-[11px] border border-ink bg-bg md:start-36" />
            <p className="font-display text-2xl leading-none font-bold uppercase">{f.when}</p>
            <div className="max-md:mt-2 md:ps-10"><h2 className="text-2xl">{f.title}</h2><p className="mt-2 max-w-prose">{f.text}</p></div>
          </li>
        ))}
      </ol>
    </>
  );
}
