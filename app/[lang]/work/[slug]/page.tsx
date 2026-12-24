import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";
import remarkGfm from "remark-gfm";
import { PageTitle } from "@/components/page-title";
import { SessionSplit } from "@/components/session-split";
import { Shots } from "@/components/shots";
import { TwoReadings } from "@/components/two-readings";
import { getSite, locales, pageMeta, siteUrl } from "@/lib/i18n";
import { nameLang } from "@/lib/names";
import { getAllWork } from "@/lib/work";

type Props = { params: Promise<{ lang: string; slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap((lang) => getAllWork(lang).map((w) => ({ lang, slug: w.slug })));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const w = getAllWork(lang).find((x) => x.slug === slug);
  return w ? pageMeta(lang, `/work/${slug}`, w.title, w.summary, "article") : {};
}

export default async function Page({ params }: Props) {
  const { lang, slug } = await params;
  const all = getAllWork(lang), s = getSite(lang), t = s.ui, projects = s.nav[1].label;
  const at = all.findIndex((x) => x.slug === slug);
  if (at < 0) notFound();
  const w = all[at], next = all[(at + 1) % all.length];
  const facts = [[t.factStatus, s.status[w.status]], [t.factYear, w.year], [t.factRole, w.role], ...(w.team ? [[t.factTeam, w.team]] : [])];
  const url = `${siteUrl}/${lang}/work/${slug}`;
  const ld = [
    { "@context": "https://schema.org", "@type": "CreativeWork", name: w.title, description: w.summary, url, dateCreated: w.year, creator: { "@type": "Person", name: "Zahra Esparghami" } },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [[projects, `${siteUrl}/${lang}/work`], [w.title, url]].map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })) },
  ];
  return (
    <article>
      <PageTitle lang={lang} title={w.title} trail={[{ href: "/work", label: projects }, { label: w.title }]} />
      <aside className="focus-in px-5 pt-8 lg:fixed lg:start-10 lg:top-[17svh] lg:max-h-[66svh] lg:w-[20vw] lg:overflow-y-auto lg:p-0">
        <dl className="grid gap-x-6 gap-y-4 max-lg:grid-cols-2">
          {facts.map(([k, v]) => <div key={k}><dt className="text-sm text-dim">{k}</dt><dd className="leading-snug">{v}</dd></div>)}
        </dl>
        <div className="mt-6 flex flex-wrap gap-2">
          {w.live && <a className="btn border-fill bg-fill text-on-fill hover:bg-bg hover:text-ink" href={w.live}>{t.visit}</a>}
          {w.repo && <a className="btn" href={w.repo}>{s.work.code}</a>}
        </div>
      </aside>
      <div className="focus-in px-5 pt-10 pb-40 lg:ms-[28vw] lg:w-[48vw] lg:px-0 lg:pt-[17svh]" style={{ "--d": 1 } as React.CSSProperties}>
        <p className="mb-10 text-xl leading-relaxed">{w.summary}</p>
        <TwoReadings images={w.images} system={w.system} t={t} />
        <div className="mt-6"><Shots id={slug} skip={w.gallerySkip} lang={lang} title={w.title} t={t} large /></div>
        {slug === "focustrack" && <div className="mt-14"><SessionSplit t={t} /></div>}
        <div className="prose-case mt-14 max-w-[68ch]">
          <MDXRemote source={w.body} options={{ mdxOptions: { remarkPlugins: [remarkGfm] } }}
            components={{ table: (p) => <div className="table-wrap" tabIndex={0} role="region" aria-label={t.results}><table {...p} /></div> }} />
        </div>
        <Link href={`/${lang}/work/${next.slug}`} className="group mt-20 block border-y border-line py-9">
          <span className="block text-dim">{t.nextProject}</span>
          <span lang={nameLang(next.title)} className="mt-1 block font-display text-[clamp(2.2rem,3.5vw,3.5rem)] leading-tight font-bold uppercase decoration-2 underline-offset-8 group-hover:underline">{next.title}</span>
        </Link>
      </div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
    </article>
  );
}
