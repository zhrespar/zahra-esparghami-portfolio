"use client";
import { useSyncExternalStore } from "react";
import type { Track } from "./sound";

export const themes = ["forest", "burgundy", "ivory"] as const;
export type Prefs = { theme: (typeof themes)[number]; motion: "full" | "calm"; track: Track; sound: boolean };
const initial: Prefs = { theme: "forest", motion: "full", track: "ambient", sound: false };
let state = initial, read = false;
const subs = new Set<() => void>();


function get() {
  if (!read) {
    read = true;
    let saved: Partial<Prefs> = {};
    try { saved = JSON.parse(localStorage.getItem("prefs") ?? "{}"); } catch {}
    state = { ...initial, ...saved, motion: document.documentElement.dataset.motion === "calm" ? "calm" : "full", sound: false };
  }
  return state;
}
export const getPrefs = get;
export const onPrefs = (f: () => void) => { subs.add(f); return () => void subs.delete(f); };
export function setPrefs(p: Partial<Prefs>) {
  state = { ...get(), ...p };
  document.documentElement.dataset.theme = state.theme;
  document.documentElement.dataset.motion = state.motion;
  try { localStorage.setItem("prefs", JSON.stringify({ theme: state.theme, motion: state.motion, track: state.track })); } catch {}
  subs.forEach((f) => f());
}
export const usePrefs = () => useSyncExternalStore(onPrefs, get, () => initial);
