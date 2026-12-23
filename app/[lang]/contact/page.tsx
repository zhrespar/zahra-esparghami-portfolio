import type { Metadata } from "next";
import { CopyEmail } from "@/components/copy-email";
import { PageTitle } from "@/components/page-title";
import { getSite } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: "Contact", description: "Get in touch about engineering roles, projects or research.", alternates: { canonical: `/${(await params).lang}/contact` } };
}
export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang);
  return (
    <>
      <PageTitle lang={lang} title="Contact" trail={[{ label: "Contact" }]} />
      <div className="focus-in mx-auto flex max-w-xl flex-col items-center px-5 pt-16 pb-40 text-center lg:min-h-svh lg:justify-center lg:py-36">
        <p className="chip">Want to say hello?</p>
        <p className="mt-5 max-w-[40ch]">Write to me about engineering roles, joint projects or research.</p>
        <p className="mt-8 w-full border-y border-line py-7 text-[clamp(1.2rem,5.4vw,2.1rem)] leading-tight"><a href={`mailto:${s.email}`} className="hover:underline hover:underline-offset-8">{s.email}</a></p>
        <div className="mt-6"><CopyEmail email={s.email} /></div>
        <ul className="mt-12 grid w-full gap-6 sm:grid-cols-3">
          {s.accounts.map((a) => <li key={a.label}><a className="link inline-flex min-h-11 items-center font-medium" href={a.href} rel="me">{a.label}</a><p className="text-sm text-dim">{a.note}</p></li>)}
        </ul>
      </div>
    </>
  );
}
