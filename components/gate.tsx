"use client";
import { useEffect, useRef, useState } from "react";
import type { Site } from "@/content/en/site";
import { loadPoints, pointsProgress } from "@/lib/points";
import { getPrefs, setPrefs, usePrefs } from "@/lib/prefs";
import { sfx } from "@/lib/sound";

const cells = ["left-0 top-0 h-1/4 w-1/4", "left-1/4 top-0 h-1/4 w-1/4", "left-0 top-1/4 h-1/2 w-1/4", "left-1/4 top-1/4 h-1/2 w-1/4", "left-0 top-3/4 h-1/4 w-1/4", "left-1/4 top-3/4 h-1/4 w-1/4", "left-1/2 top-0 h-full w-1/2"];

/** First screen of a visit. The counter follows the real download of the portrait and fonts; sound starts only from a click here. */
export function Gate({ t }: { t: Site["ui"] }) {
  const box = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const prefs = usePrefs();
  const ready = pct >= 100;

  useEffect(() => {
    if ("entered" in document.documentElement.dataset) return;
    const behind = document.querySelectorAll("[data-behind]");
    behind.forEach((e) => e.setAttribute("inert", ""));
    document.body.style.overflow = "hidden";
    let fonts = 0, shown = 0, raf = 0;
    loadPoints(getPrefs().theme).catch(() => {});
    void document.fonts.ready.then(() => { fonts = 1; });
    const tick = () => {
      const goal = 85 * pointsProgress() + 15 * fonts;
      shown = Math.min(goal, shown + 1.7);
      setPct(Math.round(shown));
      if (shown < 100) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); behind.forEach((e) => e.removeAttribute("inert")); document.body.style.overflow = ""; };
  }, []);
  useEffect(() => { if (ready) box.current?.querySelector<HTMLButtonElement>("[data-first]")?.focus({ preventScroll: true }); }, [ready]);

  const enter = (sound: boolean) => {
    if (sound) { setPrefs({ sound: true }); sfx("enter"); }
    try { sessionStorage.setItem("entered", "1"); } catch {}
    setLeaving(true);
    document.documentElement.dataset.entered = "";
    document.querySelectorAll("[data-behind]").forEach((e) => e.removeAttribute("inert"));
    document.body.style.overflow = "";
    dispatchEvent(new Event("site:enter"));
    setTimeout(() => setLeaving(false), 1500);
  };

  return (
    <div ref={box} role="dialog" aria-label={t.welcome} className={`gate ${leaving ? "leaving" : ""}`}>
      {cells.map((c, i) => <span key={c} aria-hidden className={`gate-cell ${c}`} style={{ "--i": i } as React.CSSProperties} />)}
      <div className="gate-ui absolute inset-0">
        <p aria-hidden className="absolute end-6 top-6 font-display text-7xl leading-none font-bold lg:end-10 lg:top-9 lg:text-8xl">{pct}%</p>
        <div className={`absolute inset-x-6 top-1/2 flex -translate-y-1/2 flex-wrap justify-center gap-3 transition-opacity duration-500 ${ready ? "" : "invisible opacity-0"}`}>
          <button type="button" data-first onClick={() => enter(true)} className="min-h-12 rounded-full bg-fill px-7 font-medium text-on-fill">{t.enterSound}</button>
          <button type="button" onClick={() => enter(false)} className="min-h-12 rounded-full border border-line bg-bg px-7 font-medium">{t.enterQuiet}</button>
        </div>
        <fieldset className="absolute start-6 bottom-28 lg:start-10 lg:bottom-9">
          <legend className="mb-2 text-sm text-dim">{t.motion}</legend>
          <div className="flex gap-2">
            {(["full", "calm"] as const).map((m) => (
              <label key={m} className="flex min-h-11 cursor-pointer items-center rounded-full border border-line px-5 text-sm has-checked:bg-fill has-checked:text-on-fill has-focus-visible:outline-2 has-focus-visible:outline-offset-4">
                <input type="radio" name="gate-motion" className="sr-only" checked={prefs.motion === m} onChange={() => setPrefs({ motion: m })} />{t[m]}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="absolute inset-x-6 bottom-6 lg:start-auto lg:end-10 lg:bottom-9 lg:w-72">
          <p role="status" className="mb-2 text-sm text-dim">{ready ? t.ready : t.loading}</p>
          <div className="h-3 overflow-hidden rounded-full border border-line"><div className="h-full origin-left bg-fill" style={{ transform: `scaleX(${pct / 100})` }} /></div>
        </div>
      </div>
    </div>
  );
}
