import type { Metadata } from "next";
import { en, type Site } from "@/content/en/site";
import { tr } from "@/content/tr/site";

// To add a language: create content/<lang>/site.ts and content/<lang>/work/*.mdx,
// then add it here. Layout uses logical properties, so "rtl" works for Persian.
export const locales = ["en", "tr"] as const;
export type Lang = (typeof locales)[number];
export const dir: Record<Lang, "ltr" | "rtl"> = { en: "ltr", tr: "ltr" };
const dictionaries: Record<Lang, Site> = { en, tr };

export const isLang = (v: string): v is Lang => (locales as readonly string[]).includes(v);
export const getSite = (lang: string) => dictionaries[isLang(lang) ? lang : "en"];
export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

/** Links a page to itself in the other languages; English is the default. */
export const languages = (path: string) => ({ ...Object.fromEntries(locales.map((l) => [l, `/${l}${path}`])), "x-default": `/en${path}` });

export function pageMeta(lang: string, path: string, title: string | undefined, description: string, type: "website" | "article" = "website"): Metadata {
  const s = getSite(lang);
  return {
    ...(title && { title }), description,
    alternates: { canonical: `/${lang}${path}`, languages: languages(path) },
    openGraph: {
      type, siteName: s.name, locale: lang === "tr" ? "tr_TR" : "en_US", title: title ?? `${s.name}, ${s.role}`, description,
      images: [{ url: `/img/og-${lang}.png`, width: 1200, height: 630, alt: `${s.name}. ${s.tagline.join(" ")}` }],
    },
  };
}
