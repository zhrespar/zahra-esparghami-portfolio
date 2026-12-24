import { getSite, siteUrl } from "@/lib/i18n";
import { getAllWork } from "@/lib/work";
export const dynamic = "force-static";
export function GET() {
  const s = getSite("en");
  const work = getAllWork("en").map((w) => `- [${w.title}](${siteUrl}/en/work/${w.slug}): ${w.summary} Status: ${w.status}.`).join("\n");
  return new Response(`# ${s.name}\n\n> ${s.description}\n\n## Case studies\n\n${work}\n\n## More projects\n\n${s.archive.map((a) => `- ${a.title} (${a.status}): ${a.text}`).join("\n")}\n\nTurkish version: ${siteUrl}/tr\n\n## Profiles\n\n${s.accounts.map((a) => `- [${a.label}](${a.href})`).join("\n")}\n`, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
