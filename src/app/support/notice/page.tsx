import type { Metadata } from "next";
import Image from "@/components/ui/ResponsiveImage";
import { notice as n } from "@/content/support";
import { SupportHeader } from "@/components/support/SupportHeader";

export const metadata: Metadata = {
  title: "Notice",
  description: "The latest RUBA events, campaigns and press coverage.",
  alternates: { canonical: "/support/notice" },
};

/** Notice — Figma 3872:50295. Event detail pages and article URLs were not designed/supplied. */
export default function NoticePage() {
  return (
    <>
      <SupportHeader title={n.title} subtitle={n.subtitle} />
      <div className="container-site pb-24 pt-12 md:pb-[120px]">
        <article className="relative grid overflow-hidden rounded-[24px] bg-cream md:grid-cols-[1fr_minmax(0,878px)]">
          <div className="relative z-10 p-8 md:p-[49px]">
            <p className="text-[20px] font-semibold text-point md:text-[24px]">{n.featured.tag}</p>
            <p className="mt-10 text-[16px] text-text-2 md:mt-[88px] md:text-[20px]">{n.featured.date}</p>
            <h2 className="font-display mt-2 text-[30px] font-semibold text-heading md:text-[40px]">{n.featured.title}</h2>
            <p className="mt-3 max-w-[380px] text-[16px] leading-[1.5] text-text-2 md:text-[20px]">{n.featured.text}</p>
          </div>
          <Image src={n.featured.image} alt="Interior of the RUBA pop-up store" width={878} height={534} priority className="h-auto w-full md:-ml-[120px]" />
        </article>

        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {n.cards.map((c) => (
            <li key={c.title}>
              <article>
                <Image src={c.image} alt="" width={380} height={439} className="h-auto w-full" />
                <p className="mt-4 text-[14px] font-semibold tracking-wide text-point">{c.tag}</p>
                <h3 className="mt-1 text-[22px] font-semibold text-heading md:text-[24px]">{c.title}</h3>
                {"text" in c && c.text && <p className="mt-1 text-[15px] text-text-2">{c.text}</p>}
                <p className="mt-2 text-[15px] text-text-2">{c.date}</p>
              </article>
            </li>
          ))}
        </ul>

        <section aria-labelledby="press" className="mt-24 md:mt-[110px]">
          <h2 id="press" className="font-display text-[32px] font-semibold text-heading md:text-[42px]">
            {n.pressTitle}
          </h2>
          <ul className="mt-8 divide-y divide-[#e3d2c7] border-y border-[#e3d2c7]">
            {n.press.map((p) => (
              <li key={p.title} className="flex flex-col gap-2 py-8 md:flex-row md:items-center md:justify-between">
                <span className="text-[19px] font-medium text-heading md:text-[24px]">{p.title}</span>
                {p.url ? (
                  <a href={p.url} target="_blank" rel="noreferrer" className="shrink-0 text-[17px] text-heading">
                    READ ARTICLE ↗
                  </a>
                ) : (
                  <span className="shrink-0 text-[14px] text-muted">Article link pending</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
