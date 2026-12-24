"use client";
import { useRef, useState } from "react";
import { Picture } from "@/components/picture";
import type { Site } from "@/content/en/site";
import { shots } from "@/content/shots";

type T = Pick<Site["ui"], "photos" | "enlarge" | "prev" | "next" | "close">;

/** Pictures of one project: a strip to scroll, and a larger view for the one that is chosen. */
export function Shots({ id, lang, title, t, skip = 0, large = false }: { id: string; lang: string; title: string; t: T; skip?: number; large?: boolean }) {
  const box = useRef<HTMLDialogElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const all = shots[id] ?? [];
  if (all.length <= skip) return null;
  const name = (i: number) => all[i][lang === "tr" ? "tr" : "en"];
  const go = (d: number) => setAt((i) => ((i ?? 0) + d + all.length) % all.length);
  const now = at === null ? null : all[at];
  return (
    <>
      <ul aria-label={`${t.photos}: ${title}`} className="flex snap-x gap-3 overflow-x-auto pb-3 [scrollbar-color:var(--dim)_transparent] [scrollbar-width:thin]">
        {all.slice(skip).map((s, n) => {
          const i = n + skip;
          return (
            <li key={i} className="shrink-0 snap-start">
              <button type="button" aria-label={`${t.enlarge}: ${name(i)}`} onClick={() => { setAt(i); box.current?.showModal(); }}
                className="group block cursor-zoom-in overflow-hidden rounded-md border border-line -outline-offset-2">
                <Picture unoptimized src={`/img/shots/${id}-${i + 1}-s.webp`} alt="" width={s.w} height={s.h}
                  className={`w-auto max-w-[72vw] object-cover object-top transition-opacity group-hover:opacity-85 sm:max-w-none ${large ? "h-52 md:h-64" : "h-36 md:h-44"}`} />
              </button>
              {large && <p className="mt-2 w-0 min-w-full text-xs text-dim">{name(i)}</p>}
            </li>
          );
        })}
      </ul>
      <dialog ref={box} aria-label={`${t.photos}: ${title}`} onClose={() => setAt(null)}
        onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        className="m-auto max-h-[96dvh] w-fit max-w-[94vw] rounded-md border border-line bg-bg p-0 text-ink backdrop:bg-black/75">
        {now && at !== null && (
          <div className="p-3 md:p-4">
            <Picture key={at} unoptimized priority src={`/img/shots/${id}-${at + 1}.webp`} alt={name(at)} width={now.w} height={now.h}
              className="mx-auto h-auto max-h-[74dvh] w-auto max-w-full rounded-sm bg-ivory object-contain" />
            <div className="mt-3 flex w-0 min-w-full flex-wrap items-center gap-x-5 gap-y-3">
              <p aria-live="polite" className="min-w-0 flex-[1_1_14rem] text-sm">{name(at)} <span className="text-dim">({at + 1}/{all.length})</span></p>
              <div className="flex gap-2">
                {all.length > 1 && <button type="button" className="btn min-h-11 px-4 text-sm" onClick={() => go(-1)}>{t.prev}</button>}
                {all.length > 1 && <button type="button" className="btn min-h-11 px-4 text-sm" onClick={() => go(1)}>{t.next}</button>}
                <button type="button" autoFocus className="btn min-h-11 px-4 text-sm" onClick={() => box.current?.close()}>{t.close}</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
