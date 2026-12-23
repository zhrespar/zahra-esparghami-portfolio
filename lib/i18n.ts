import { en } from "@/content/en/site";

// To add a language: create content/<lang>/site.ts and content/<lang>/work/*.mdx,
// then add it here. Layout uses logical properties, so "rtl" works for Persian.
export const locales = ["en"] as const;
export type Lang = (typeof locales)[number];
export const dir: Record<Lang, "ltr" | "rtl"> = { en: "ltr" };
const dictionaries: Record<Lang, typeof en> = { en };

export const isLang = (v: string): v is Lang => (locales as readonly string[]).includes(v);
export const getSite = (lang: string) => dictionaries[isLang(lang) ? lang : "en"];
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
