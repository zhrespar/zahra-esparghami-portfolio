"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Site } from "@/content/en/site";
import { rememberLang } from "@/lib/names";
import { getPrefs, onPrefs, setPrefs, themes, usePrefs } from "@/lib/prefs";
import { sfx, startSound, stopSound, wave } from "@/lib/sound";

const clock = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Istanbul", hour: "2-digit", minute: "2-digit" });
const everySecond = (f: () => void) => { const id = setInterval(f, 1000); return () => clearInterval(id); };

type T = Site["ui"];

function SoundButton({ t }: { t: T }) {
  const { sound } = usePrefs();
  const line = useRef<SVGPathElement>(null);
  useEffect(() => {
    const buf = new Uint8Array(512), flat = "M0 12H56";
    let raf = 0;
    const loop = () => {
      if (wave(buf)) {
        let d = "";
        for (let i = 0; i <= 28; i++) d += `${i ? "L" : "M"}${i * 2} ${(12 + Math.max(-11, Math.min(11, ((buf[i * 14] - 128) / 128) * 34 * Math.sin((i / 28) * Math.PI)))).toFixed(1)}`;
        line.current?.setAttribute("d", d);
      }
      raf = requestAnimationFrame(loop);
    };
    if (sound && getPrefs().motion === "full") loop(); else line.current?.setAttribute("d", sound ? "M0 12Q7 2 14 12T28 12T42 12T56 12" : flat);
    return () => cancelAnimationFrame(raf);
  }, [sound]);
  return (
    <button type="button" aria-pressed={sound} aria-label={t.sound} onClick={() => setPrefs({ sound: !sound })} className="flex min-h-14 shrink-0 flex-col items-center justify-center px-2 text-xs text-dim hover:text-ink">
      <svg width="56" height="24" viewBox="0 0 56 24" aria-hidden><path ref={line} d="M0 12H56" fill="none" stroke="var(--ink)" strokeWidth="1.6" /></svg>
      <span aria-hidden>{sound ? t.soundOn : t.soundOff}</span>
    </button>
  );
}

function Choice<T extends string>({ name, legend, value, options, onPick }: { name: string; legend: string; value: T; options: { v: T; label: string; note?: string; swatch?: string }[]; onPick: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm text-dim">{legend}</legend>
      <div className="grid gap-1.5">
        {options.map((o) => (
          <label key={o.v} className="flex min-h-11 cursor-pointer items-center gap-3 rounded border border-line px-3 text-sm has-checked:bg-fill has-checked:text-on-fill has-focus-visible:outline-2 has-focus-visible:outline-offset-2">
            <input type="radio" name={name} className="sr-only" checked={value === o.v} onChange={() => onPick(o.v)} />
            {o.swatch && <span aria-hidden className="size-4 rounded-full border border-dim" style={{ background: o.swatch }} />}
            {o.label}{o.note && <span className="ms-auto text-xs">{o.note}</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function Settings({ t }: { t: T }) {
  const p = usePrefs();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [open]);
  const swatch = { forest: "#252b25", burgundy: "#552d37", ivory: "#f5f0e8" };
  return (
    <div ref={box} className="fixed end-0 top-1/2 z-30 flex -translate-y-1/2 items-center" onKeyDown={(e) => { if (e.key === "Escape") { setOpen(false); box.current?.querySelector("button")?.focus(); } }}>
      <button type="button" aria-label={t.settings} aria-expanded={open} aria-controls="settings" onClick={() => { setOpen(!open); sfx("slide"); }} className="grid h-11 w-7 place-items-center rounded-s-md lg:w-11 bg-fill text-on-fill">
        <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 6h9M15 6h3M2 14h3M9 14h9" /><circle cx="13" cy="6" r="2" /><circle cx="7" cy="14" r="2" /></svg>
      </button>
      {open && (
        <div id="settings" className="rise box grid max-h-[80svh] w-72 gap-5 overflow-y-auto rounded-e-none p-5">
          <h2 className="text-2xl">{t.settings}</h2>
          <Choice name="theme" legend={t.color} value={p.theme} onPick={(theme) => setPrefs({ theme })} options={themes.map((v) => ({ v, label: t.themes[v], swatch: swatch[v] }))} />
          <Choice name="track" legend={t.soundtrack} value={p.track} onPick={(track) => setPrefs({ track, sound: true })} options={[{ v: "ambient", label: t.ambient, note: t.ambientNote }, { v: "pulse", label: t.pulse, note: t.pulseNote }]} />
          <Choice name="motion" legend={t.motion} value={p.motion} onPick={(motion) => setPrefs({ motion })} options={[{ v: "full", label: t.full }, { v: "calm", label: t.calm }]} />
        </div>
      )}
    </div>
  );
}

type Item = { href: string; label: string };
export function Chrome({ lang, langs, t, first, last, email, items, accounts }: { lang: string; langs: readonly string[]; t: T; first: string; last: string; email: string; items: Item[]; accounts: Item[] }) {
  const path = usePathname().replace(/(.)\/$/, "$1");
  const [menu, setMenu] = useState("");
  const open = menu === path; // a new page closes the menu
  const time = useSyncExternalStore(everySecond, () => clock.format(new Date()), () => "");
  const box = useRef<HTMLElement>(null);
  const all = [{ href: "", label: t.home }, ...items].map((n, i) => ({ ...n, n: i + 1, href: `/${lang}${n.href}` }));
  const here = all.findLast((n) => path === n.href || path.startsWith(n.href + "/")) ?? all[0];

  // Switching language replaces the <html> element, so its settings are put back before the page is painted.
  useLayoutEffect(() => {
    const { theme, motion } = getPrefs(), d = document.documentElement.dataset;
    d.theme = theme; d.motion = motion;
    try { if (sessionStorage.getItem("entered")) d.entered = ""; } catch {}
  }, []);
  useEffect(() => {
    const apply = () => { const p = getPrefs(); if (p.sound) startSound(p.track); else stopSound(); };
    const off = onPrefs(apply);
    const hit = (e: Event) => (e.target as Element | null)?.closest?.("a,button,label");
    const click = (e: MouseEvent) => { if (hit(e) && !(e.target as Element).matches("input")) sfx("click"); };
    let was: Element | null | undefined;
    const over = (e: PointerEvent) => { const el = hit(e); if (el && el !== was && e.pointerType === "mouse") sfx("tick"); was = el; };
    addEventListener("click", click); addEventListener("pointerover", over, { passive: true });
    return () => { off(); removeEventListener("click", click); removeEventListener("pointerover", over); };
  }, []);
  useEffect(() => { sfx("slide"); }, [path]);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(""); };
    addEventListener("pointerdown", out);
    return () => removeEventListener("pointerdown", out);
  }, [open]);

  return (
    <div data-behind>
      {["edge-top", "edge-bottom"].map((e) => <div key={e} aria-hidden className={`edge ${e} ${here === all[0] ? "lg:hidden" : ""}`} />)}
      <header className="fixed start-5 top-5 z-20 lg:start-10 lg:top-8">
        <Link href={`/${lang}`} aria-label={`${first} ${last}, ${t.home}`} className="flex min-h-11 items-center gap-2.5 text-sm leading-snug font-medium">
          <span className="text-end">{first}<br />{last}</span><span className="border-s border-ink ps-2.5">{t.portfolio}<br />2026</span>
        </Link>
      </header>
      <footer className="fixed start-10 bottom-8 z-20 hidden gap-12 text-sm leading-snug lg:flex">
        <p><span className="text-dim">{t.hello}</span><br /><a href={`mailto:${email}`} className="link inline-flex min-h-6 items-center font-medium">{email}</a></p>
        <p><span className="text-dim">{t.localTime}</span><br /><span className="inline-flex min-h-6 items-center font-medium">{t.city} {time}</span></p>
      </footer>
      <div className="fixed inset-x-5 bottom-5 z-20 flex items-end gap-3 lg:start-auto lg:end-10 lg:bottom-8">
        <SoundButton t={t} />
        <nav aria-label={t.language} className="flex min-h-14 shrink-0 flex-col justify-center text-xs lg:flex-row lg:items-center">
          {langs.map((l) => (
            <Link key={l} href={path.replace(`/${lang}`, `/${l}`)} hrefLang={l} lang={l} aria-current={l === lang ? "true" : undefined} aria-label={{ en: "English", tr: "Türkçe" }[l]} onClick={() => rememberLang(l)}
              className="grid min-h-7 w-9 place-items-center rounded border border-transparent uppercase text-dim hover:text-ink aria-[current]:border-line aria-[current]:font-medium aria-[current]:text-ink lg:min-h-9"><span lang="en">{l}</span></Link>
          ))}
        </nav>
        <nav ref={box} aria-label={t.mainNav} className="relative min-w-0 flex-1 lg:w-72" onKeyDown={(e) => { if (e.key === "Escape") { setMenu(""); box.current?.querySelector("button")?.focus(); } }}>
          {open && (
            <div id="menu" className="rise box absolute inset-x-0 bottom-full mb-2 max-h-[calc(100svh-9rem)] overflow-y-auto p-2">
              <ul>
                {all.map((n) => (
                  <li key={n.href}><Link href={n.href} aria-current={n === here ? "page" : undefined} onClick={() => { if (n.href === path) setMenu(""); }}
                    className="flex min-h-13 items-center gap-3 rounded px-3 font-display text-xl font-bold uppercase hover:bg-fill hover:text-on-fill aria-[current=page]:bg-panel">
                    <span className="font-mono text-xs font-normal">[{n.n}]</span>{n.label}</Link></li>
                ))}
              </ul>
              <ul className="mt-2 flex flex-wrap border-t border-line pt-2">
                {accounts.map((a) => <li key={a.label}><a href={a.href} rel="me" className="flex min-h-11 items-center rounded px-3 text-sm hover:bg-fill hover:text-on-fill">{a.label}</a></li>)}
              </ul>
            </div>
          )}
          <button type="button" aria-expanded={open} aria-controls="menu" aria-label={`${t.menuOn} ${here.label}`} onClick={() => { setMenu(open ? "" : path); sfx("slide"); }} className="box flex min-h-14 w-full items-center gap-3 ps-4 pe-2 text-start">
            <span className="text-xs text-dim max-sm:hidden">[{here.n}]</span><span className="truncate font-medium uppercase">{here.label}</span>
            <span aria-hidden className="ms-auto grid size-10 place-items-center rounded bg-fill text-on-fill">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" className={`transition-transform duration-300 ${open ? "rotate-45" : ""}`}><circle cx="8" cy="3" r="1.9" /><circle cx="8" cy="13" r="1.9" /><circle cx="3" cy="8" r="1.9" /><circle cx="13" cy="8" r="1.9" /></svg>
            </span>
          </button>
        </nav>
      </div>
      <Settings t={t} />
    </div>
  );
}
