import type { MetadataRoute } from "next";
import { locales, siteUrl } from "@/lib/i18n";
import { getAllWork } from "@/lib/work";

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((l) => ["", "/work", "/journey", "/about", "/contact", ...getAllWork(l).map((w) => `/work/${w.slug}`)].map((p) => ({ url: `${siteUrl}/${l}${p}` })));
}
