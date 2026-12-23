import type { Metadata } from "next";
import { Antonio, IBM_Plex_Mono } from "next/font/google";
import { notFound } from "next/navigation";
import { Chrome } from "@/components/chrome";
import { Field } from "@/components/field";
import { dir, getSite, isLang, locales, siteUrl } from "@/lib/i18n";
import { bootScript } from "@/lib/prefs-boot";
import "../globals.css";

const display = Antonio({ subsets: ["latin", "latin-ext"], weight: "700", variable: "--font-antonio" });
const mono = IBM_Plex_Mono({ subsets: ["latin", "latin-ext"], weight: ["400", "500"], variable: "--font-plex" });

export const dynamicParams = false;
export const generateStaticParams = () => locales.map((lang) => ({ lang }));

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const { lang } = await params;
  const s = getSite(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `${s.name}, computer engineering portfolio`, template: `%s | ${s.name}` },
    description: s.description,
    openGraph: { type: "website", siteName: s.name, locale: lang },
    twitter: { card: "summary_large_image" },
  };
}

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ lang: string }> }) {
  const { lang } = await params;
  if (!isLang(lang)) notFound();
  const s = getSite(lang);
  const person = {
    "@context": "https://schema.org", "@type": "Person", name: s.name, url: `${siteUrl}/${lang}`, description: s.description,
    affiliation: { "@type": "CollegeOrUniversity", name: "Biruni University" },
    knowsAbout: s.fields.map((f) => f.name), knowsLanguage: ["fa", "tr", "en"], sameAs: s.accounts.map((a) => a.href),
  };
  return (
    <html lang={lang} dir={dir[lang]} suppressHydrationWarning className={`${display.variable} ${mono.variable}`}>
      <body>
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
        <noscript><style>{".gate{display:none}"}</style></noscript>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-40 focus:bg-fill focus:p-4 focus:text-on-fill">Skip to content</a>
        <Field />
        <Chrome lang={lang} first={s.name.split(" ")[0]} last={s.name.split(" ")[1]} email={s.email} items={s.nav} accounts={s.accounts} />
        <main id="main" tabIndex={-1} className="outline-none">{children}</main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }} />
      </body>
    </html>
  );
}
