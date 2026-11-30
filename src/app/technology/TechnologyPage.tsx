"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { technology as t } from "@/content/technology";
import { StructureExplorer } from "@/components/technology/StructureExplorer";
import { MicrocurrentActivation } from "@/components/technology/MicrocurrentActivation";
import { SkinVideo } from "@/components/technology/SkinVideo";
import { Accordion, AnswerPending } from "@/components/ui/Accordion";

/**
 * Technology — Figma 3872:46233 (DEVICE state), 46378 (PATCH), 46523 (CONTACT).
 * Hero 1440 × 593; content column x 110–1330; section titles Plus Jakarta 52.
 */
export function TechnologyPage() {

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

      {/* Figma 3872:46237 — white band behind the anchor nav + Product Structure (the structure videos
          are shot on white). flow-root keeps the nav margin inside; the band reaches 74px past the
          explorer (as in Figma) via a negative margin, so no section moves. */}
      <div className="flow-root bg-white pb-[74px] -mb-[74px]">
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
          <StructureExplorer />
        </section>
      </div>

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
        <MicrocurrentActivation />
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
          <SkinVideo />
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
