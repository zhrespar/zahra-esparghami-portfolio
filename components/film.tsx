"use client";
import { useState } from "react";
import { Picture } from "@/components/picture";
import { nameLang } from "@/lib/names";

type Frame = { src: string; name: string; alt: string };

/**
 * Photos that enter on the left and leave on the right, in an endless loop.
 * The strip is drawn twice, so the second copy covers the seam. Without motion it is a strip to scroll by hand (see .film in globals.css).
 */
export function Film({ frames, label, pause, play }: { frames: readonly Frame[]; label: string; pause: string; play: string }) {
  const [still, setStill] = useState(false);
  // The strip travels to the right, so the next photo has to stand to the left of the current one.
  const order = [frames[0], ...frames.slice(1).reverse()];
  const strip = (copy: boolean) => (
    <ul className="film-strip" aria-hidden={copy || undefined}>
      {order.map((f) => (
        <li key={f.src} className="film-frame">
          <div className="scan min-h-0 flex-1"><Picture src={f.src} alt={copy ? "" : f.alt} width={720} height={960} unoptimized loading="eager" fetchPriority={f === frames[0] ? "high" : "low"} className="h-full w-full object-cover" /></div>
          <p lang={nameLang(f.name)} className="truncate border-t border-line bg-bg px-3 py-1.5 text-sm">{f.name}</p>
        </li>
      ))}
    </ul>
  );
  return (
    <div className="film" data-still={still || undefined}>
      <div className="film-window no-bar" role="group" aria-label={label} tabIndex={0}>
        <div className="film-track">{strip(false)}{strip(true)}</div>
      </div>
      <button type="button" className="film-button" aria-label={still ? play : pause} onClick={() => setStill(!still)}>
        <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">{still ? <path d="M4 2l10 6-10 6z" /> : <path d="M3 2h3.5v12H3zM9.5 2H13v12H9.5z" />}</svg>
      </button>
    </div>
  );
}
