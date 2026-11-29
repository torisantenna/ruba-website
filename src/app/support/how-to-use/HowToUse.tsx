"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useEffect, useState } from "react";
import { howToUse as h } from "@/content/support";
import { SupportHeader } from "@/components/support/SupportHeader";

type Tab = (typeof h.tabs)[number]["key"];

/** How to Use — three Figma frames are three tabs of one page (3872:49580 / 49694 / 49644). */
export function HowToUse() {
  const [tab, setTab] = useState<Tab>("apply");
  useEffect(() => {
    const hash = window.location.hash.replace("#", "") as Tab;
    if (h.tabs.some((t) => t.key === hash)) setTab(hash);
  }, []);
  const select = (k: Tab) => {
    setTab(k);
    history.replaceState(null, "", `#${k}`);
  };

  return (
    <>
      <SupportHeader title={h.title} subtitle={h.subtitle} />
      <div role="tablist" aria-label="How to use" className="container-site mt-12 flex flex-wrap justify-center gap-x-10 gap-y-2 border-b border-[#e3d2c7]">
        {h.tabs.map((t) => (
          <button
            key={t.key}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            onClick={() => select(t.key)}
            className={`-mb-px border-b-2 pb-4 text-[16px] font-medium transition-colors ${
              tab === t.key ? "border-heading text-heading" : "border-transparent text-muted hover:text-heading"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div id={`panel-${tab}`} role="tabpanel" aria-labelledby={`tab-${tab}`} className="container-site pb-24 pt-16 md:pb-[120px] md:pt-[90px]">
        {tab === "apply" && (
          <>
            <div className="mx-auto max-w-[760px] text-center">
              <h2 className="font-display text-[32px] font-semibold text-heading md:text-[52px]">{h.apply.title}</h2>
              <p className="mt-4 text-[17px] leading-[1.5] text-text-2 md:text-[20px]">{h.apply.text}</p>
            </div>
            <ol className="mt-14 space-y-12 md:mt-[90px] md:space-y-[62px]">
              {h.apply.steps.map((s) => (
                <li key={s.n} className="grid items-center gap-6 rounded-[24px] bg-cream p-6 md:grid-cols-[1fr_556px] md:gap-10 md:p-[40px] md:pl-[76px]">
                  <div>
                    <p className="text-[16px] font-medium text-point md:text-[20px]">{s.n}</p>
                    <h3 className="font-display mt-2 text-[26px] font-semibold text-heading md:text-[32px]">{s.title}</h3>
                    {s.text.map((p) => (
                      <p key={p} className="mt-3 max-w-[460px] text-[16px] leading-[1.6] text-text-2 md:text-[18px]">
                        {p}
                      </p>
                    ))}
                    {"tag" in s && s.tag && (
                      <span className="mt-4 inline-block rounded-full bg-[#ead9cd] px-4 py-1.5 text-[14px] text-text">{s.tag}</span>
                    )}
                  </div>
                  <Image src={s.image} alt="" width={556} height={270} className="h-auto w-full rounded-[16px]" />
                </li>
              ))}
            </ol>
          </>
        )}

        {tab === "start" && (
          <>
            <div className="grid gap-8 lg:grid-cols-[492px_1fr] lg:gap-[64px]">
              <Image src={h.start.hero} alt="Model touching her cheek" width={492} height={594} className="h-auto w-full rounded-[16px]" />
              <div className="lg:pt-[65px]">
                <h2 className="font-display text-[32px] font-semibold text-heading md:text-[52px]">{h.start.title}</h2>
                <p className="mt-4 max-w-[420px] text-[17px] leading-[1.5] text-text-2 md:text-[20px]">{h.start.text}</p>
                <div className="mt-10 grid grid-cols-2 gap-4 md:mt-[60px] md:gap-[30px]">
                  {h.start.side.map((src, i) => (
                    <Image key={src} src={src} alt={i === 0 ? "Opening a RUBA patch sachet" : "RUBA device, patches and cradle on a vanity"} width={399} height={270} className="h-auto w-full rounded-[16px]" />
                  ))}
                </div>
              </div>
            </div>
            <ol className="mt-16 space-y-8 md:mt-[110px] md:space-y-[107px]">
              {h.start.steps.map((s) => (
                <li key={s.title} className="grid items-center gap-6 md:grid-cols-[556px_1fr] md:gap-[56px]">
                  <Image src={s.image} alt="" width={556} height={240} className="h-auto w-full rounded-[16px]" />
                  <div>
                    <h3 className="font-display text-[24px] font-semibold text-heading md:text-[32px]">{s.title}</h3>
                    <p className="mt-3 max-w-[520px] text-[16px] leading-[1.6] text-text-2 md:text-[20px]">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        )}

        {tab === "care" && (
          <>
            <div className="grid items-center gap-8 md:grid-cols-[292px_1fr_292px]">
              <Image src={h.care.side[0]} alt="RUBA storage case open with a cloth" width={292} height={310} className="hidden h-auto w-full rounded-[16px] md:block" />
              <div className="text-center">
                <h2 className="font-display text-[32px] font-semibold leading-[1.2] text-heading md:text-[52px]">
                  {h.care.title[0]}
                  <br />
                  {h.care.title[1]}
                </h2>
                <p className="mx-auto mt-6 max-w-[480px] text-[17px] leading-[1.5] text-text-2 md:text-[20px]">{h.care.text}</p>
              </div>
              <Image src={h.care.side[1]} alt="Wiping a RUBA module with a cloth" width={292} height={310} className="hidden h-auto w-full rounded-[16px] md:block md:mt-[86px]" />
            </div>
            <ul className="mt-16 grid gap-x-[80px] gap-y-14 md:mt-[80px] md:grid-cols-2">
              {h.care.items.map((c) => (
                <li key={c.title}>
                  <Image src={c.image} alt="" width={569} height={307} className="h-auto w-full rounded-[16px]" />
                  <h3 className="font-display mt-8 text-[26px] font-semibold text-heading md:text-[32px]">{c.title}</h3>
                  <p className="mt-2 max-w-[460px] text-[16px] leading-[1.6] text-text-2 md:text-[20px]">{c.text}</p>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
