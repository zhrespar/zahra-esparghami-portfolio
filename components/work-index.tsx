"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type Item = { title: string; summary: string; href: string; cats: string[] };
type Case = Item & { status: string; slug: string; images: string[] };

function Thumb({ slug, images }: Pick<Case, "slug" | "images">) {
  if (!images.length)
    return slug === "diabetic-retinopathy"
      ? <span className="flex h-full items-center justify-center gap-2.5">{[8, 14, 20, 27, 35].map((d) => <span key={d} className="rounded-full bg-fill" style={{ width: d, height: d }} />)}</span>
      : <span className="grid h-full grid-cols-8 content-center gap-1 px-6">{Array.from({ length: 40 }, (_, i) => <span key={i} className={`aspect-square ${Math.floor(i / 8) % 3 === 1 ? "bg-fill" : "border border-dim"}`} />)}</span>;
  if (images.length === 1) return <Image src={images[0]} alt="" width={440} height={275} className="h-full w-full object-cover object-left-top" />;
  return <span className="flex h-full items-center justify-center gap-2 bg-blush px-3 pt-3">{images.slice(0, slug === "zed" ? 2 : 3).map((s) => <Image key={s} src={s} alt="" width={160} height={348} className={slug === "zed" ? "min-w-0 flex-1 object-contain" : "w-[30%] self-start rounded-md"} />)}</span>;
}

export function WorkIndex({ items, archive, cats }: { items: Case[]; archive: Item[]; cats: readonly string[] }) {
  const [cat, setCat] = useState("All");
  const keep = (i: Item) => cat === "All" || i.cats.includes(cat);
  const cases = items.filter(keep), rest = archive.filter(keep);
  return (
    <>
      <div role="group" aria-label="Filter projects" className="flex flex-wrap gap-2">
        {["All", ...cats].map((c) => <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className="btn min-h-11 px-4 text-sm aria-pressed:bg-fill aria-pressed:text-on-fill">{c}</button>)}
      </div>
      <p aria-live="polite" className="sr-only">{cases.length + rest.length} projects shown</p>
      <ul className="mt-8">
        {cases.map((w) => (
          <li key={w.href} className="rise border-t border-line">
            <Link href={w.href} className="group grid gap-x-8 gap-y-5 py-8 sm:grid-cols-[minmax(0,1fr)_13rem]">
              <div>
                <h2 className="text-[clamp(1.9rem,2.7vw,2.7rem)] decoration-2 underline-offset-8 group-hover:underline">{w.title}</h2>
                <p className="mt-3 flex flex-wrap gap-1.5"><span className="chip border-fill bg-fill text-on-fill">{w.status}</span>{w.cats.filter((c) => c !== w.status).map((c) => <span key={c} className="chip">{c}</span>)}</p>
                <p className="mt-3 text-sm">{w.summary}</p>
              </div>
              <span aria-hidden className="box block h-44 overflow-hidden sm:h-36"><Thumb slug={w.slug} images={w.images} /></span>
            </Link>
          </li>
        ))}
      </ul>
      {rest.length > 0 && (
        <section className="mt-12">
          <h2 className="text-[clamp(1.9rem,2.7vw,2.7rem)]">More on GitHub</h2>
          <ul className="mt-6 grid gap-1.5 sm:grid-cols-2">
            {rest.map((w) => <li key={w.href}><a href={w.href} className="box group block h-full p-4 hover:bg-fill hover:text-on-fill"><h3 className="font-mono text-base font-medium normal-case">{w.title}</h3><p className="mt-1 text-sm">{w.summary}</p></a></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
