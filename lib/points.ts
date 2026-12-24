import { asset } from "./asset";
/** Point portrait: little-endian int16 quadruples (x, y, depth, brightness). Shared by the gate's counter and the portrait.
    The ivory theme draws shadows with ink instead of light with points, so it has its own file. */
const jobs: Partial<Record<string, Promise<Int16Array<ArrayBuffer>>>> = {};
let done = 0;
export const pointsProgress = () => done;
export function loadPoints(theme: string) {
  const file = theme === "ivory" ? "zahra-points-ink" : "zahra-points";
  return (jobs[file] ??= (async () => {
    const res = await fetch(asset(`/img/${file}.bin`));
    if (!res.ok || !res.body) throw new Error("portrait unavailable");
    const total = Number(res.headers.get("content-length")) || 416000, reader = res.body.getReader(), parts: Uint8Array[] = [];
    let got = 0;
    for (;;) {
      const { done: end, value } = await reader.read();
      if (end) break;
      parts.push(value); got += value.length; done = Math.min(1, got / total);
    }
    const all = new Uint8Array(got);
    parts.reduce((at, p) => (all.set(p, at), at + p.length), 0);
    done = 1;
    return new Int16Array(all.buffer);
  })().catch((e) => { done = 1; throw e; }));
}
