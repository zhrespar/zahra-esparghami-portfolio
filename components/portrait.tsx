"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { loadPoints } from "@/lib/points";
import { getPrefs, onPrefs } from "@/lib/prefs";

const VERT = `attribute vec4 p; attribute float r; uniform vec2 scale, mouse; uniform float stir, zoom, form, size, time, light;
varying float a;
void main(){
  vec3 q = vec3(p.xy*1.6, p.z);
  float wait = r*.45, k = smoothstep(wait, wait+.55, form);
  float ang = r*43.7, far = 1.0-k;
  q += vec3(cos(ang), sin(ang*1.7), sin(ang*2.3)) * far*far*(1.1+r);
  q.xy += .006*vec2(sin(time*.9+r*60.), cos(time*.7+r*90.)) * step(.96, r) * 3.;
  // The picture stays flat, so her proportions never change. Near the pointer a share of the points fly off in
  // every direction and return; the rest hold the face in place.
  vec2 d = q.xy-mouse; float near = exp(-dot(d,d)*7.)*stir;
  vec2 h = (q.xy-vec2(.16,.48))/vec2(.27,.34); float face = exp(-pow(dot(h,h), 2.)); // her face stays readable
  q.xy += vec2(cos(ang*3.), sin(ang*3.)) * near * smoothstep(mix(.5,.93,face), 1., r) * (.08+.5*fract(r*917.));
  vec2 s = q.xy*zoom*scale;
  gl_Position = vec4(s, 0., 1.);
  gl_PointSize = size*(.75+.75*p.w);
  a = mix(p.w, .2+.8*p.w, light)*(.15+.85*k);
}`;
const FRAG = `precision mediump float; uniform vec3 ink; varying float a;
void main(){ float d = length(gl_PointCoord-.5); float e = a*smoothstep(.5,.18,d); gl_FragColor = vec4(ink*e, e); }`;

/** Zahra's photo as about 52,000 points. It assembles once, then loosens around the pointer and settles again. */
export function Portrait({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const cv = ref.current!, gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    let raf = 0, dead = false;
    const undo: (() => void)[] = [];
    let shown = getPrefs().theme;
    void loadPoints(shown).then((data) => {
      if (dead) return;
      if (!gl) throw new Error("no webgl");
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("shader");
      gl.useProgram(prog);
      let n = data.length / 4;
      const rnd = new Float32Array(n).map(() => Math.random());
      const attr = (name: string, arr: ArrayBufferView<ArrayBuffer>, k: number, type: number, norm: boolean, buf = gl.createBuffer()) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
        const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, type, norm, 0, 0);
      };
      const points = gl.createBuffer();
      attr("p", data, 4, gl.SHORT, true, points); attr("r", rnd, 1, gl.FLOAT, false);
      const u = (name: string) => gl.getUniformLocation(prog, name);
      const U = { stir: u("stir"), zoom: u("zoom"), scale: u("scale"), mouse: u("mouse"), form: u("form"), size: u("size"), time: u("time"), light: u("light"), ink: u("ink") };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      let tx = 9, ty = 9, mx = 9, my = 9, heat = 0, stir = 0, kx = 1, ky = 1, start = 0, count = n;
      const paint = (t: number) => {
        const calm = getPrefs().motion === "calm", form = calm ? 1 : start ? Math.min(1, (t - start) / 2600) : 0.12;
        if (mx > 8) { mx = tx; my = ty; }
        mx += (tx - mx) * 0.14; my += (ty - my) * 0.14; heat *= 0.965; stir += (heat - stir) * 0.09;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.stir, calm ? 0 : stir); gl.uniform1f(U.zoom, calm ? 1 : 1 + Math.sin(t / 2600) * 0.012);
        gl.uniform2f(U.mouse, mx / kx, my / ky);
        gl.uniform1f(U.form, form); gl.uniform1f(U.time, calm ? 0 : t / 1000);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      const loop = (t: number) => { paint(t); raf = requestAnimationFrame(loop); };
      const setup = () => {
        const dpr = Math.min(devicePixelRatio, 2), b = cv.getBoundingClientRect();
        cv.width = b.width * dpr; cv.height = b.height * dpr;
        gl.viewport(0, 0, cv.width, cv.height);
        const wide = innerWidth >= 960, k = 0.94 * Math.min(1, (b.width / b.height) * (wide ? (innerWidth < 1100 ? 0.46 : 0.58) : 0.78)); // leaves room for the text beside it
        kx = (k * b.height) / b.width; ky = k; gl.uniform2f(U.scale, kx, ky);
        gl.uniform1f(U.size, Math.max(1.25, (k * b.height) / 370) * dpr);
        count = k * b.height < 420 ? Math.floor(n * 0.7) : n;
        const light = shown === "ivory";
        gl.uniform1f(U.light, light ? 1 : 0);
        gl.uniform3fv(U.ink, light ? [0.333, 0.176, 0.216] : [0.961, 0.941, 0.91]);
        cancelAnimationFrame(raf);
        if (getPrefs().motion === "calm") paint(0); else if (!document.hidden) raf = requestAnimationFrame(loop);
      };
      const retheme = () => {
        const theme = getPrefs().theme;
        void loadPoints(theme).then((next) => {
          if (dead || theme !== getPrefs().theme) return;
          shown = theme; n = Math.min(next.length / 4, rnd.length);
          attr("p", next, 4, gl.SHORT, true, points); setup();
        }).catch(() => {});
      };
      const move = (e: PointerEvent) => {
        const b = cv.getBoundingClientRect();
        tx = ((e.clientX - b.left) / b.width) * 2 - 1; ty = 1 - ((e.clientY - b.top) / b.height) * 2;
        heat = Math.min(1, heat + 0.12);
      };
      const enter = () => { start = performance.now(); };
      if ("entered" in document.documentElement.dataset) enter();
      const ro = new ResizeObserver(setup); ro.observe(cv);
      addEventListener("pointermove", move, { passive: true }); addEventListener("site:enter", enter); document.addEventListener("visibilitychange", setup);
      undo.push(onPrefs(retheme), () => { ro.disconnect(); removeEventListener("pointermove", move); removeEventListener("site:enter", enter); document.removeEventListener("visibilitychange", setup); });
    }).catch(() => { if (!dead) setFailed(true); });
    return () => { dead = true; cancelAnimationFrame(raf); undo.forEach((f) => f()); };
  }, []);
  if (failed) return <Image src="/img/zahra-laptop.webp" alt={alt} width={760} height={662} className="mx-auto h-full w-auto object-contain" />;
  return <canvas ref={ref} role="img" aria-label={alt} className="h-full w-full" />;
}
