"use client";
import { useEffect, useRef } from "react";
import { getPrefs, onPrefs } from "@/lib/prefs";

/** The woven ground: a fine grid that breathes and bends away from the pointer. */
export function Field() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!, c = cv.getContext("2d")!;
    const cell = 24;
    let raf = 0, last = 0, mx = -999, my = -999, w = 0, h = 0;
    const draw = (t: number) => {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--line");
      c.lineWidth = 1;
      const cols = Math.ceil(w / cell) + 2, rows = Math.ceil(h / cell) + 2, s = t / 3800;
      const at = (i: number, j: number): [number, number] => {
        const x = (i - 1) * cell, y = (j - 1) * cell;
        const a = Math.sin(x / 210 + s) + Math.cos(y / 170 - s * 0.8), b = Math.cos(x / 180 - s * 0.6) + Math.sin(y / 230 + s);
        const dx = x - mx, dy = y - my, push = 16 * Math.exp(-(dx * dx + dy * dy) / 16000), d = Math.hypot(dx, dy) || 1;
        return [x + a * 9 + (dx / d) * push, y + b * 9 + (dy / d) * push];
      };
      const pts = Array.from({ length: rows }, (_, j) => Array.from({ length: cols }, (_, i) => at(i, j)));
      c.beginPath();
      for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) c[i ? "lineTo" : "moveTo"](...pts[j][i]);
      for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) c[j ? "lineTo" : "moveTo"](...pts[j][i]);
      c.stroke();
    };
    const loop = (t: number) => { raf = requestAnimationFrame(loop); if (t - last > 40) { last = t; draw(t); } };
    const run = () => { cancelAnimationFrame(raf); if (getPrefs().motion === "calm" || document.hidden) draw(0); else raf = requestAnimationFrame(loop); };
    // The canvas keeps the height of the largest viewport, so a toolbar that hides while scrolling does not stretch or redraw it.
    const size = () => { if (w === cv.clientWidth && h === cv.clientHeight) return; w = cv.width = cv.clientWidth; h = cv.height = cv.clientHeight; draw(last); };
    const move = (e: PointerEvent) => { mx = e.clientX; my = e.clientY; };
    size(); run();
    const off = onPrefs(run);
    addEventListener("resize", size); addEventListener("pointermove", move, { passive: true }); document.addEventListener("visibilitychange", run);
    return () => { cancelAnimationFrame(raf); off(); removeEventListener("resize", size); removeEventListener("pointermove", move); document.removeEventListener("visibilitychange", run); };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-x-0 top-0 -z-10 h-lvh w-full opacity-45 [mask-image:radial-gradient(60rem_34rem_at_38%_34%,#000_20%,transparent),radial-gradient(42rem_30rem_at_82%_78%,#000,transparent)]" />;
}
