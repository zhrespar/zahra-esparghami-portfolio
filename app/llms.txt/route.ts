import { getSite, siteUrl } from "@/lib/i18n";
import { getAllWork } from "@/lib/work";
export const dynamic = "force-static";
export function GET() {
  const s = getSite("en");
  const work = getAllWork("en").map((w) => `- [${w.title}](${siteUrl}/en/work/${w.slug}): ${w.summary} Status: ${w.status}.`).join("\n");
  return new Response(`# ${s.name}\n\n> ${s.description}\n\n## Work\n\n${work}\n\n## Profiles\n\n${s.accounts.map((a) => `- [${a.label}](${a.href})`).join("\n")}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
