import type { MetadataRoute } from "next";
import { languages, locales, siteUrl } from "@/lib/i18n";
import { getAllWork } from "@/lib/work";

// GitHub Pages addresses end with a slash.
const end = process.env.NEXT_PUBLIC_BASE_PATH ? "/" : "";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((l) => ["", "/work", "/journey", "/research", "/ventures", "/about", "/contact", ...getAllWork(l).map((w) => `/work/${w.slug}`)].map((p) => ({ url: `${siteUrl}/${l}${p}${end}`, alternates: { languages: Object.fromEntries(Object.entries(languages(p)).map(([k, v]) => [k, siteUrl + v + end])) } })));
}
