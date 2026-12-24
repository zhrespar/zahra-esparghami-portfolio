"use client";
import { useEffect, useState } from "react";

const roman = ["I", "II", "III", "IV", "V"];

/** Follows the chapter being read. The second color grows with the story: a narrow strip at the start, the whole page at the end. */
export function ChapterRail({ label, titles }: { label: string; titles: string[] }) {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const read = () => {
      const tops = titles.map((_, i) => document.getElementById(`chapter-${i + 1}`)?.getBoundingClientRect().top ?? 0);
      setAt(Math.max(0, tops.findLastIndex((t) => t < innerHeight * 0.5)));
    };
    read(); addEventListener("scroll", read, { passive: true }); addEventListener("resize", read);
    return () => { removeEventListener("scroll", read); removeEventListener("resize", read); };
  }, [titles]);
  return (
    <>
      <div aria-hidden className="fixed inset-y-0 start-0 -z-10 w-full origin-left bg-panel transition-transform duration-1000 ease-out rtl:origin-right" style={{ transform: `scaleX(${[0.04, 0.12, 0.44, 0.73, 1][at]})` }} />
      <nav aria-label={label} className="fixed start-10 top-1/2 z-20 hidden -translate-y-1/2 lg:block">
        <ol className="grid gap-1">
          {titles.map((t, i) => (
            <li key={t}><a href={`#chapter-${i + 1}`} aria-current={i === at ? "step" : undefined} aria-label={`${label} ${roman[i]}: ${t}`}
              className="grid size-11 place-items-center rounded-full border border-line bg-bg font-display text-lg leading-none font-bold aria-[current]:bg-fill aria-[current]:text-on-fill">{roman[i]}</a></li>
          ))}
        </ol>
      </nav>
    </>
  );
}
