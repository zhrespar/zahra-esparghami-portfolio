"use client";
import { Picture } from "@/components/picture";
import { useEffect, useRef, useState } from "react";
import { loadPoints } from "@/lib/points";
import { getPrefs, onPrefs } from "@/lib/prefs";

const VERT = `attribute vec4 p; attribute float r; uniform vec2 scale, off, mouse, turn; uniform float stir, form, size, time, light;
varying float a, tone;
void main(){
  float loose = step(1., r), id = fract(r), ang = id*43.7;
  vec3 q = vec3(p.xy*1.6, p.z);
  // A share of the points near the pointer flies off and returns. Her face is left almost untouched.
  vec2 d = q.xy-mouse; float near = exp(-dot(d,d)*7.)*stir;
  vec2 h = (q.xy-vec2(.16,.48))/vec2(.27,.34); float face = exp(-pow(dot(h,h), 2.));
  q.xy += vec2(cos(ang*3.), sin(ang*3.)) * near * smoothstep(mix(.6,.97,face), 1., id) * (.08+.45*fract(id*917.));
  // Welcome: every point starts in a wide cloud and spirals to its own place, each at its own moment.
  float k = smoothstep(0., 1., clamp((form-id*.42)/.58, 0., 1.)), far = 1.-k;
  float b = id*917.3, c = fract(id*611.7)*6.2832, reach = far*far*(.5+1.9*fract(id*389.1));
  q += vec3(cos(c+far*2.4), sin(c+far*2.4), sin(b))*vec3(1.25,.8,.9)*reach;
  q.xy += .012*vec2(sin(time*.5+b), cos(time*.4+b*2.))*loose*4.;
  // A real turn around the middle of her face. The depth of the face is shallow, so its proportions hold.
  vec3 v = q-vec3(.16,.48,0.);
  v = vec3(v.x*cos(turn.x)+v.z*sin(turn.x), v.y, v.z*cos(turn.x)-v.x*sin(turn.x));
  v = vec3(v.x, v.y*cos(turn.y)-v.z*sin(turn.y), v.z*cos(turn.y)+v.y*sin(turn.y));
  float w = 1./(1.-.14*v.z);
  gl_Position = vec4((v.xy*w+vec2(.16,.48))*scale+off, 0., 1.);
  gl_PointSize = size*(.75+.75*p.w)*w*mix(1., .8, far);
  tone = p.w; a = mix(p.w, .2+.8*p.w, light)*mix(1., .5, min(1., far*2.));
}`;
const FRAG = `precision mediump float; uniform vec3 deep, mid, high; varying float a, tone;
void main(){ float d = length(gl_PointCoord-.5), e = a*smoothstep(.5,.18,d);
  gl_FragColor = vec4(mix(mix(deep, mid, smoothstep(.12,.45,tone)), high, smoothstep(.45,.85,tone))*e, e); }`;
const DUST = 420, rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
/** Shadow, middle and light of the drawing: taupe, blush and ivory, or wine ink on the light theme. */
const INKS = { dark: ["#b7a99a", "#e8d8d0", "#f5f0e8"], ivory: ["#552d37", "#552d37", "#552d37"] };

/** A few loose points in front of and behind the figure; they give the space its depth. They come first in the buffer. */
function withDust(data: Int16Array) {
  const all = new Int16Array(DUST * 4 + data.length);
  for (let i = 0; i < DUST; i++) {
    let x = 0, y = 0;
    do { x = Math.random() * 2 - 1; y = Math.random() * 2 - 1; } while (Math.hypot((x - 0.1) / 0.3, (y - 0.3) / 0.36) < 1);
    all.set([x * 32767, y * 32767, (Math.random() * 1.6 - 0.8) * 32767, (0.12 + Math.random() * 0.3) * 32767], i * 4);
  }
  all.set(data, DUST * 4);
  return all;
}

/** Zahra's photo as about 52,000 points. It assembles from a cloud, then turns with the pointer. */
export function Portrait({ alt }: { alt: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const cv = ref.current!, gl = cv.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
    let raf = 0, dead = false;
    const undo: (() => void)[] = [];
    let shown = getPrefs().theme;
    void loadPoints(shown).then((file) => {
      if (dead) return;
      if (!gl) throw new Error("no webgl");
      const prog = gl.createProgram()!;
      for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
        const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
      }
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("shader");
      gl.useProgram(prog);
      const data = withDust(file); let n = data.length / 4;
      const rnd = new Float32Array(n).map((_, i) => Math.random() * 0.999 + (i < DUST ? 1 : 0));
      const attr = (name: string, arr: ArrayBufferView<ArrayBuffer>, k: number, type: number, norm: boolean, buf = gl.createBuffer()) => {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW);
        const l = gl.getAttribLocation(prog, name); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, k, type, norm, 0, 0);
      };
      const points = gl.createBuffer();
      attr("p", data, 4, gl.SHORT, true, points); attr("r", rnd, 1, gl.FLOAT, false);
      const u = (name: string) => gl.getUniformLocation(prog, name);
      const U = { stir: u("stir"), turn: u("turn"), off: u("off"), scale: u("scale"), mouse: u("mouse"), form: u("form"), size: u("size"), time: u("time"), light: u("light"), deep: u("deep"), mid: u("mid"), high: u("high") };
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

      let tx = 9, ty = 9, mx = 9, my = 9, heat = 0, stir = 0, kx = 1, ky = 1, ox = 0, oy = 0, yaw = 0, tilt = 0, sway = 0.05, start = 0, count = n;
      const paint = (t: number) => {
        const calm = getPrefs().motion === "calm", form = calm ? 1 : start ? Math.min(1, (t - start) / 3400) : 0.3;
        if (mx > 8) { mx = tx; my = ty; }
        mx += (tx - mx) * 0.14; my += (ty - my) * 0.14; heat *= 0.965; stir += (heat - stir) * 0.09;
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(U.stir, calm ? 0 : stir); gl.uniform2f(U.mouse, (mx - ox) / kx, (my - oy) / ky);
        const aim = tx > 8 ? 0 : Math.max(-1, Math.min(1, tx - ox)), lift = tx > 8 ? 0 : Math.max(-1, Math.min(1, ty));
        yaw += (aim * 0.34 - yaw) * 0.07; tilt += (-lift * 0.07 - tilt) * 0.07;
        gl.uniform2f(U.turn, calm ? 0 : yaw + Math.sin(t / 2100) * sway + 0.5 * (1 - form) ** 2, calm ? 0 : tilt);
        gl.uniform1f(U.form, form); gl.uniform1f(U.time, calm ? 0 : t / 1000);
        gl.drawArrays(gl.POINTS, 0, count);
      };
      const loop = (t: number) => { paint(t); raf = requestAnimationFrame(loop); };
      const setup = () => {
        const dpr = Math.min(devicePixelRatio, 2), b = cv.getBoundingClientRect(), pw = Math.round(b.width * dpr), ph = Math.round(b.height * dpr);
        // Setting the size also clears the canvas, so do it only when the size is new.
        if (cv.width !== pw || cv.height !== ph) { cv.width = pw; cv.height = ph; }
        gl.viewport(0, 0, cv.width, cv.height);
        const wide = innerWidth >= 960, W = b.width, H = b.height;
        // Pixels per unit. On a wide screen the figure fills the space between the introduction and the facts.
        const from = wide ? W * 0.055 + Math.min(W * 0.25, 384) + 4 : W * 0.04, to = wide ? W * 0.935 - 240 + (W < 1200 ? -10 : 76) : W * 0.96;
        const top = wide ? 122 : 4, bottom = H - (wide ? 100 : 4), unit = Math.min((to - from) / 2.17, (bottom - top) / 1.94);
        kx = (2 * unit) / W; ky = (2 * unit) / H; sway = 0.05;
        ox = (from + to + 0.29 * unit) / W - 1; oy = 1 - (top + bottom - 0.05 * unit) / H;
        gl.uniform2f(U.scale, kx, ky); gl.uniform2f(U.off, ox, oy);
        gl.uniform1f(U.size, Math.max(1.25, unit / 185) * dpr);
        count = unit < 210 ? Math.floor(n * 0.7) : n;
        const light = shown === "ivory";
        gl.uniform1f(U.light, light ? 1 : 0);
        INKS[light ? "ivory" : "dark"].forEach((c, i) => gl.uniform3fv([U.deep, U.mid, U.high][i], rgb(c)));
        cancelAnimationFrame(raf);
        if (getPrefs().motion === "calm") paint(0); else if (!document.hidden) loop(performance.now());
      };
      const retheme = () => {
        const theme = getPrefs().theme;
        void loadPoints(theme).then((next) => {
          if (dead || theme !== getPrefs().theme) return;
          shown = theme; const dusty = withDust(next); n = Math.min(dusty.length / 4, rnd.length);
          attr("p", dusty, 4, gl.SHORT, true, points); setup();
        }).catch(() => {});
      };
      const move = (e: PointerEvent) => {
        if (e.pointerType === "touch") return; // A finger here is scrolling the page, not pointing at the figure.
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
  if (failed) return <Picture src="/img/zahra-laptop.webp" alt={alt} width={760} height={662} className="mx-auto h-full w-auto object-contain" />;
  return <canvas ref={ref} role="img" aria-label={alt} className="h-full w-full" />;
}
