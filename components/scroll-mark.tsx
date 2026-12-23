"use client";
import { useEffect, useRef } from "react";

/** How far down the list you are. */
export function ScrollMark() {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const f = () => { const max = document.documentElement.scrollHeight - innerHeight; if (ref.current) ref.current.style.top = `${max > 0 ? Math.min(1, scrollY / max) * 90 : 0}%`; };
    f(); addEventListener("scroll", f, { passive: true }); addEventListener("resize", f);
    return () => { removeEventListener("scroll", f); removeEventListener("resize", f); };
  }, []);
  return <div aria-hidden className="fixed start-10 top-1/2 z-20 hidden h-64 w-1 -translate-y-1/2 lg:block"><span className="absolute inset-y-0 start-1/2 w-px bg-line" /><span ref={ref} className="absolute top-0 h-[10%] w-full rounded bg-fill" /></div>;
}
