"use client";
import { Picture } from "@/components/picture";
import { useState } from "react";
import type { Site } from "@/content/en/site";
import type { Work } from "@/lib/work";

/** Case-study cover: the product on one side of the line, its system on the other. Stacks on phones. */
export function TwoReadings({ images, system, t }: Pick<Work, "images" | "system"> & { t: Pick<Site["ui"], "cut" | "cutText"> }) {
  const [cut, setCut] = useState(50);
  const phones = images.length > 0 && images[0].h > images[0].w * 1.5;
  const steps = (
    <ol className="w-full">
      {system.map((s, i) => (
        <li key={s.step} className="relative flex gap-5 pb-5 last:pb-0">
          {i < system.length - 1 && <span aria-hidden className="absolute start-[5px] top-4 h-full w-px bg-line" />}
          <span aria-hidden className="relative mt-2 size-[11px] shrink-0 bg-fill" />
          <span><b className="block font-medium">{s.step}</b><span className="text-sm text-dim">{s.detail}</span></span>
        </li>
      ))}
    </ol>
  );
  if (!images.length)
    return <div className="box p-7">{steps}</div>;
  const pics = (
    <div className={`flex h-full items-center gap-4 md:gap-6 ${phones ? "" : "justify-start"}`}>
      {images.slice(0, phones ? 3 : images.length > 1 ? 4 : 1).map((im, i) => (
        <Picture key={im.src} src={im.src} alt={im.alt} width={im.w} height={im.h} priority={i === 0}
          sizes={images.length === 1 ? "(min-width:768px) 80vw, 100vw" : "(min-width:768px) 22vw, 45vw"}
          className={`${images.length === 1 ? "min-w-0 w-full object-contain" : phones ? "min-w-0 rounded-2xl max-md:w-[47%] md:h-full md:w-auto" : "min-w-0 max-h-full flex-1 object-contain"} ${i > 1 ? "max-md:hidden" : ""}`} />
      ))}
    </div>
  );
  return (
    <div className="overflow-hidden rounded-md border border-line">
      <div className="md:hidden">
        <div className="bg-blush px-5 py-8">{pics}</div>
        <div className="bg-bg px-5 py-9">{steps}</div>
      </div>
      <div className="hidden md:block">
        <div className="relative h-[27rem] overflow-hidden">
          <div className="absolute inset-0 bg-blush p-6">{pics}</div>
          <div className="absolute inset-0 bg-bg" style={{ clipPath: `inset(0 0 0 ${cut}%)` }}>
            <div className="flex h-full items-center"><div className="ms-[56%] w-[40%]">{steps}</div></div>
          </div>
          <div aria-hidden className="absolute inset-y-0 w-px bg-ink" style={{ left: `${cut}%` }} />
        </div>
        <div className="flex items-center gap-5 border-t border-line px-6 py-2 text-sm">
          <label htmlFor="cut" className="shrink-0">{t.cut}</label>
          <input id="cut" type="range" min={0} max={100} value={cut} onChange={(e) => setCut(+e.target.value)}
            aria-valuetext={`${cut}${t.cutText}`} className="h-11 w-full accent-(--fill)" />
        </div>
      </div>
    </div>
  );
}
