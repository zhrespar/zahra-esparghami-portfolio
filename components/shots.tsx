"use client";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Picture } from "@/components/picture";
import type { Site } from "@/content/en/site";
import { asset } from "@/lib/asset";
import { shots } from "@/content/shots";

type T = Pick<Site["ui"], "photos" | "enlarge" | "prev" | "next" | "close">;

/** Pictures of one project: a strip to scroll, and a larger view for the one that is chosen. */
export function Shots({ id, lang, title, t, skip = 0, large = false }: { id: string; lang: string; title: string; t: T; skip?: number; large?: boolean }) {
  const box = useRef<HTMLDialogElement>(null), shut = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<number | null>(null);
  const all = shots[id] ?? [];
  const name = (i: number) => all[i][lang === "tr" ? "tr" : "en"];
  const go = (d: number) => setAt((i) => ((i ?? 0) + d + all.length) % all.length);
  const now = at === null ? null : all[at];
  // The neighbors are fetched early, so the next picture is there when it is asked for.
  useEffect(() => {
    if (at === null) return;
    for (const d of [1, all.length - 1]) new window.Image().src = asset(`/img/shots/${id}-${((at + d) % all.length) + 1}.webp`);
  }, [at, all.length, id]);
  if (all.length <= skip) return null;
  // The close event comes a moment late. If another picture is already open by then, it must not be emptied.
  return (
    <>
      <ul aria-label={`${t.photos}: ${title}`} className="flex snap-x gap-3 overflow-x-auto pb-3 [scrollbar-color:var(--dim)_transparent] [scrollbar-width:thin]">
        {all.slice(skip).map((s, n) => {
          const i = n + skip;
          return (
            <li key={i} className="shrink-0 snap-start">
              <button type="button" aria-label={`${t.enlarge}: ${name(i)}`} onClick={() => { flushSync(() => setAt(i)); box.current?.showModal(); shut.current?.focus(); }}
                className="group block cursor-zoom-in touch-manipulation overflow-hidden rounded-md border border-line -outline-offset-2">
                <Picture unoptimized src={`/img/shots/${id}-${i + 1}-s.webp`} alt="" width={s.w} height={s.h}
                  className={`w-auto max-w-[72vw] object-cover object-top transition-opacity group-hover:opacity-85 sm:max-w-none ${large ? "h-52 md:h-64" : "h-36 md:h-44"}`} />
              </button>
              {large && <p className="mt-2 w-0 min-w-full text-xs text-dim">{name(i)}</p>}
            </li>
          );
        })}
      </ul>
      <dialog ref={box} aria-label={`${t.photos}: ${title}`} onClose={() => { if (!box.current?.open) setAt(null); }}
        onClick={(e) => { if (e.target === e.currentTarget) box.current?.close(); }}
        onKeyDown={(e) => { if (e.key === "ArrowRight") go(1); if (e.key === "ArrowLeft") go(-1); }}
        className="m-auto max-h-[96svh] w-fit max-w-[94vw] overflow-x-hidden overscroll-contain rounded-md border border-line bg-bg p-0 text-ink backdrop:bg-[rgb(0_0_0/.72)]">
        {now && at !== null && (
          <div className="p-3 md:p-4">
            {/* The frame has its final size before the picture arrives. Until then the small copy fills it. */}
            <div className="relative mx-auto overflow-hidden rounded-sm bg-cover" style={{ width: `min(${now.w}px, calc(94vw - 2.25rem), ${((70 * now.w) / now.h).toFixed(2)}svh)`, aspectRatio: `${now.w} / ${now.h}`, backgroundImage: `url("${asset(`/img/shots/${id}-${at + 1}-s.webp`)}")` }}>
              <Picture key={at} unoptimized priority src={`/img/shots/${id}-${at + 1}.webp`} alt={name(at)} width={now.w} height={now.h} className="absolute inset-0 h-full w-full" />
            </div>
            <div className="mt-3 flex w-[calc(94vw-2.25rem)] min-w-full max-w-md flex-wrap items-center gap-x-5 gap-y-3">
              <p aria-live="polite" className="min-h-[2lh] min-w-0 flex-[1_1_14rem] text-sm sm:min-h-0">{name(at)} <span className="text-dim">({at + 1}/{all.length})</span></p>
              <div className="flex gap-2">
                {all.length > 1 && <button type="button" className="btn min-h-11 px-4 text-sm" onClick={() => go(-1)}>{t.prev}</button>}
                {all.length > 1 && <button type="button" className="btn min-h-11 px-4 text-sm" onClick={() => go(1)}>{t.next}</button>}
                <button type="button" ref={shut} className="btn min-h-11 px-4 text-sm" onClick={() => box.current?.close()}>{t.close}</button>
              </div>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
