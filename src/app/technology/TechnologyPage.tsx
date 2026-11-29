"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { useState } from "react";
import { technology as t } from "@/content/technology";
import { Accordion, AnswerPending } from "@/components/ui/Accordion";

/**
 * Technology — Figma 3872:46233 (DEVICE state), 46378 (PATCH), 46523 (CONTACT).
 * Hero 1440 × 593; content column x 110–1330; section titles Plus Jakarta 52.
 */
export function TechnologyPage() {
  const [stateIdx, setStateIdx] = useState(0);
  const [active, setActive] = useState(false);
  const s = t.structure.states[stateIdx];

  return (
    <>
      <section className="relative isolate flex h-[560px] items-end overflow-hidden md:h-[593px]">
        <Image src={t.hero.image} alt="Disassembled RUBA modules, patches and circuit boards laid out on a beige surface" fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/70 via-espresso/20 to-transparent" aria-hidden />
        <div className="mx-auto w-full max-w-[1440px] px-6 pb-14 text-cream md:px-[121px] md:pb-[64px]">
          <h1 className="font-display text-[44px] font-semibold leading-[1.1] md:text-[64px]">{t.hero.title}</h1>
          <p className="mt-3 max-w-[680px] text-[18px] leading-[1.5] md:text-[24px]">
            {t.hero.text[0]} <br className="hidden md:block" />
            {t.hero.text[1]}
          </p>
        </div>
      </section>

      <nav aria-label="On this page" className="container-site mt-10 flex flex-wrap justify-center gap-x-10 gap-y-2 text-[16px] text-point">
        {t.anchors.map((a) => (
          <a key={a.href} href={a.href} className="hover:text-heading">
            {a.label}
          </a>
        ))}
      </nav>

      {/* Product structure explorer */}
      <section id="structure" aria-labelledby="structure-title" className="container-site scroll-mt-28 pt-16 text-center md:pt-[60px]">
        <h2 id="structure-title" className="font-display text-[36px] font-semibold text-heading md:text-[52px]">
          {t.structure.title}
        </h2>
        <p className="mt-2 text-[17px] text-text-2 md:text-[20px]">{t.structure.subtitle}</p>
        <div className="mt-12 grid items-center gap-10 text-left lg:grid-cols-[1fr_695px] lg:gap-6">
          <figure className="flex flex-col items-center">
            <div className="relative grid aspect-square w-full max-w-[440px] place-items-center">
              {t.structure.states.map((st, i) => (
                <Image
                  key={st.key}
                  src={st.poster}
                  alt={`RUBA ${st.tab.toLowerCase()} view`}
                  width={440}
                  height={440}
                  aria-hidden={i !== stateIdx}
                  className={`absolute inset-0 m-auto max-h-full w-auto object-contain mix-blend-multiply transition-all duration-700 ${
                    i === stateIdx ? "scale-100 opacity-100" : "scale-95 opacity-0"
                  }`}
                />
              ))}
            </div>
            <figcaption className="mt-4 text-[14px] tracking-wide text-muted">{t.structure.hint}</figcaption>
          </figure>
          <div>
            <h3 className="font-display text-[28px] font-semibold text-heading md:text-[40px]">{s.title}</h3>
            <p className="mt-6 max-w-[620px] text-[17px] leading-[1.6] text-text-2 md:text-[20px]">{s.text}</p>
            <div role="tablist" aria-label="Product structure" className="mt-10 flex flex-wrap items-center gap-2 border-b border-[#e3d2c7]">
              {t.structure.states.map((st, i) => (
                <button
                  key={st.key}
                  role="tab"
                  aria-selected={i === stateIdx}
                  onClick={() => setStateIdx(i)}
                  className={`-mb-px border-b-2 px-4 pb-3 text-[17px] font-semibold tracking-wide transition-colors md:text-[19px] ${
                    i === stateIdx ? "border-heading text-heading" : "border-transparent text-muted hover:text-heading"
                  }`}
                >
                  {st.tab}
                </button>
              ))}
              <button type="button" onClick={() => setStateIdx(0)} className="ml-auto pb-3 text-[15px] text-muted underline-offset-4 hover:underline">
                {t.structure.reset}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Microcurrent technology */}
      <section id="microcurrent" aria-labelledby="mc-title" className="container-site scroll-mt-28 pt-24 md:pt-[125px]">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <h2 id="mc-title" className="font-display text-[36px] font-semibold text-heading md:text-[52px]">
              {t.microcurrent.title}
            </h2>
            <p className="mt-3 text-[18px] font-medium text-heading md:text-[20px]">{t.microcurrent.subtitle}</p>
            <p className="mt-3 max-w-[500px] text-[16px] leading-[1.6] text-text-2">{t.microcurrent.text}</p>
          </div>
          <ul className="flex gap-8 md:gap-12">
            {t.microcurrent.features.map((f) => (
              <li key={f.title} className="text-center">
                <span className="block text-[16px] font-semibold text-heading">{f.title}</span>
                <span className="text-[13px] text-text-2">{f.sub}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative mt-10 overflow-hidden rounded-[24px] bg-[#7c6656]">
          <button
            type="button"
            onClick={() => setActive((v) => !v)}
            aria-pressed={active}
            aria-label={active ? "Turn RUBA off" : "Activate RUBA"}
            className="relative block w-full"
          >
            <Image src={t.microcurrent.image} alt="Two RUBA devices on four-petal patches" width={991} height={557} className="mx-auto h-auto w-full max-w-[991px]" />
            {/* microcurrent flow — subtle animated rings, only while active */}
            <span aria-hidden className={`pointer-events-none absolute inset-0 transition-opacity duration-500 ${active ? "opacity-100" : "opacity-0"}`}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className="absolute left-[34%] top-[47%] size-[260px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-cream/60 motion-safe:animate-[ruba-pulse_2.4s_ease-out_infinite]"
                  style={{ animationDelay: `${i * 0.8}s` }}
                />
              ))}
            </span>
          </button>
          <div className="absolute left-6 top-6 flex items-center gap-3 rounded-full bg-black/20 px-3 py-2 text-[12px] font-semibold text-cream backdrop-blur md:left-[61px]">
            <span className={`relative h-5 w-9 rounded-full transition-colors ${active ? "bg-rose" : "bg-white/30"}`}>
              <span className={`absolute top-0.5 size-4 rounded-full bg-white transition-all ${active ? "left-[18px]" : "left-0.5"}`} />
            </span>
            {active ? "ON" : "OFF"}
          </div>
          <div className="absolute bottom-6 right-6 max-w-[260px] text-right text-cream md:bottom-[40px] md:right-[40px]">
            <p className="text-[20px] font-semibold md:text-[22px]">{t.microcurrent.toggle.title}</p>
            <p className="mt-1 text-[14px] text-cream/85 md:text-[16px]">{t.microcurrent.toggle.hint}</p>
          </div>
        </div>
      </section>

      {/* How it works on skin */}
      <section id="skin" aria-labelledby="skin-title" className="container-site scroll-mt-28 pt-24 md:pt-[110px]">
        <div className="relative">
          <div className="relative z-10 max-w-[532px]">
            <h2 id="skin-title" className="font-display text-[36px] font-semibold text-heading md:text-[52px]">
              {t.skin.title}
            </h2>
            <p className="mt-3 text-[18px] font-medium text-heading md:text-[20px]">{t.skin.subtitle}</p>
            <p className="mt-3 text-[16px] leading-[1.6] text-text-2">{t.skin.text}</p>
          </div>
          <Image src={t.skin.image} alt="Cross-section illustration: RUBA patch on the skin surface above dermal layers" width={1057} height={379} className="mt-6 h-auto w-full lg:absolute lg:right-[-110px] lg:top-0 lg:mt-0 lg:w-[1057px] lg:-z-0 lg:opacity-95" />
        </div>
        <ol className="mt-10 grid gap-8 md:grid-cols-3 lg:mt-[230px]">
          {t.skin.steps.map((st) => (
            <li key={st.n} className="flex items-start gap-5">
              <Image src={st.image} alt="" width={159} height={144} className="w-[140px] shrink-0 rounded-[16px] md:w-[159px]" />
              <div className="pt-2">
                <span className="text-[16px] text-muted">{st.n}</span>
                <h3 className="mt-1 text-[20px] font-semibold text-heading">{st.title}</h3>
                <p className="mt-2 text-[13px] leading-[1.5] text-text-2">{st.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section aria-labelledby="tfaq" className="container-site grid gap-6 pt-24 md:pt-[113px] lg:grid-cols-[401px_1fr] lg:gap-[48px] lg:px-16">
        <div>
          <h2 id="tfaq" className="font-display text-[40px] font-semibold text-heading md:text-[52px]">
            {t.faq.title}
          </h2>
          <p className="mt-2 text-[18px] text-text-2 md:text-[20px]">{t.faq.subtitle}</p>
        </div>
        <Accordion
          className="divide-y divide-[#e3d2c7] border-y border-[#e3d2c7]"
          items={t.faq.items.map((q, i) => ({ id: `tech-faq-${i}`, title: q, content: <AnswerPending /> }))}
        />
      </section>

      {/* CTA */}
      <section className="container-site pb-24 pt-20 md:pb-[120px] md:pt-[72px]">
        <div className="grid items-center overflow-hidden rounded-[24px] bg-cream md:grid-cols-[1fr_420px]">
          <div className="p-8 md:p-16">
            <h2 className="font-display text-[30px] font-semibold text-heading md:text-[40px]">{t.cta.title}</h2>
            <p className="mt-3 text-[16px] text-text-2">{t.cta.text}</p>
            <Link href={t.cta.button.href} className="pill mt-8 bg-button-dark text-white">
              {t.cta.button.label}
            </Link>
          </div>
          <Image src={t.cta.image} alt="RUBA device mounted on its patch" width={420} height={317} className="h-auto w-full mix-blend-multiply" />
        </div>
      </section>
    </>
  );
}
