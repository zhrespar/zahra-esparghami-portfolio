import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { z } from "zod";

export const categories = ["AI", "Software", "Research", "Systems"] as const;
export const statuses = ["Live", "Prototype", "Research", "Design only", "Concept"] as const;

// A missing or misspelled field fails the build, so an entry can't ship without its status.
const schema = z.object({
  title: z.string(),
  summary: z.string(),
  status: z.enum(statuses),
  year: z.string(),
  role: z.string(),
  team: z.string().optional(),
  categories: z.array(z.enum(categories)).min(1),
  order: z.number(),
  repo: z.url().optional(),
  live: z.url().optional(),
  images: z.array(z.object({ src: z.string(), alt: z.string(), w: z.number(), h: z.number() })).default([]),
  /** How many gallery pictures the cover already shows. */
  gallerySkip: z.number().default(0),
  system: z.array(z.object({ step: z.string(), detail: z.string() })).min(2),
});
export type Work = z.infer<typeof schema> & { slug: string; body: string };

export function getAllWork(lang: string): Work[] {
  const root = path.join(process.cwd(), "content", lang, "work");
  return fs
    .readdirSync(root)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => {
      const { data, content } = matter(fs.readFileSync(path.join(root, f), "utf8"));
      return { ...schema.parse(data), slug: f.replace(/\.mdx$/, ""), body: content };
    })
    .sort((a, b) => a.order - b.order);
}
