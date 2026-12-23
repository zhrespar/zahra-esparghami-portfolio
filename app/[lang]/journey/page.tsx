import type { Metadata } from "next";
import { Journey } from "@/components/journey";
import { PageTitle } from "@/components/page-title";
import { ScrollMark } from "@/components/scroll-mark";
import { getSite } from "@/lib/i18n";

type Props = { params: Promise<{ lang: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: "Journey and vision", description: "Zahra Esparghami's path through computer engineering, and the plans that come next.", alternates: { canonical: `/${(await params).lang}/journey` } };
}
export default async function Page({ params }: Props) {
  const { lang } = await params;
  const s = getSite(lang);
  return (
    <>
      <PageTitle lang={lang} title="Journey" trail={[{ label: "Journey" }]} />
      <ScrollMark />
      <div className="focus-in px-5 pt-8 pb-40 lg:ms-[17vw] lg:w-[54vw] lg:px-0 lg:pt-36">
        <p className="mb-8 max-w-[56ch]">From first Java programs to research and working products. The solid line has happened. The dashed line is where I want to go.</p>
        <Journey past={s.journey} future={s.vision} />
      </div>
    </>
  );
}
