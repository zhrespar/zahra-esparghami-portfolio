import Link from "next/link";
import { getSite } from "@/lib/i18n";
import { nameLang } from "@/lib/names";

/** Page name in the top corner: fixed on wide screens, part of the page on small ones. */
export function PageTitle({ lang, title, trail }: { lang: string; title: string; trail: { href?: string; label: string }[] }) {
  const t = getSite(lang).ui;
  const long = title.length > 12;
  return (
    <div className="flex flex-col items-end px-5 pt-5 text-end lg:fixed lg:end-10 lg:top-6 lg:z-20 lg:p-0">
      <nav aria-label={t.breadcrumb} className="max-lg:relative max-lg:z-11 max-lg:max-w-[48vw]">
        <ol className="flex flex-wrap justify-end text-xs text-dim">
          {[{ href: "", label: t.home }, ...trail].map((t, i) => (
            <li key={t.label} className={`flex items-center ${long && t.href === undefined ? "max-lg:sr-only" : ""}`}>{i > 0 && <span aria-hidden className="px-1.5">/</span>}
              {t.href === undefined ? <span aria-current="page" className="text-ink">{t.label}</span> : <Link href={`/${lang}${t.href}`} className="flex min-h-6 items-center hover:text-ink">{t.label}</Link>}</li>
          ))}
        </ol>
      </nav>
      <h1 lang={nameLang(title)} className={`focus-in ${long ? "mt-14 lg:w-min text-[clamp(2.6rem,3.6vw,4rem)] max-lg:mt-12 max-lg:max-w-none max-lg:text-balance" : "text-[clamp(3rem,5.4vw,5.4rem)] max-lg:mt-12 lg:mt-1"}`}>{title}</h1>
    </div>
  );
}
