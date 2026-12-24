import type { Metadata } from "next";
import { CopyEmail } from "@/components/copy-email";
import { PageTitle } from "@/components/page-title";
import { getSite, pageMeta } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params, s = getSite(lang);
  return pageMeta(lang, "/contact", s.contact.title, s.meta.contact);
}
export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang);
  return (
    <>
      <PageTitle lang={lang} title={s.contact.title} trail={[{ label: s.contact.title }]} />
      <div className="focus-in mx-auto flex max-w-xl flex-col items-center px-5 pt-16 pb-40 text-center lg:min-h-svh lg:justify-center lg:py-36">
        <h2 className="text-[clamp(2.2rem,3.8vw,3.6rem)]">{s.contact.lead}</h2>
        <p className="mt-5 max-w-[44ch]">{s.contact.text}</p>
        <p className="mt-8 w-full border-y border-line py-7 text-[clamp(1.2rem,5.4vw,2.1rem)] leading-tight"><a href={`mailto:${s.email}`} className="hover:underline hover:underline-offset-8">{s.email}</a></p>
        <div className="mt-6"><CopyEmail email={s.email} t={s.contact} /></div>
        <ul className="mt-12 grid w-full gap-6 sm:grid-cols-3">
          {s.accounts.map((a) => <li key={a.label}><a className="link inline-flex min-h-11 items-center font-medium" href={a.href} rel="me">{a.label}</a><p className="text-sm text-dim">{a.note}</p></li>)}
        </ul>
      </div>
    </>
  );
}
