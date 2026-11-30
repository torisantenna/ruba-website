"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { technology as techContent } from "@/content/technology";
import { useT } from "@/i18n";
import { StructureExplorer } from "@/components/technology/StructureExplorer";
import { MicrocurrentActivation } from "@/components/technology/MicrocurrentActivation";
import { SkinVideo } from "@/components/technology/SkinVideo";
import { SectionNav } from "@/components/technology/SectionNav";
import { MICROCURRENT_ICONS } from "@/components/technology/MicrocurrentIcons";
import { Accordion, AnswerPending } from "@/components/ui/Accordion";

/**
 * Technology — Figma 3872:46233 (DEVICE state), 46378 (PATCH), 46523 (CONTACT).
 * Hero 1440 × 593; content column x 110–1330; section titles Plus Jakarta 52.
 */
export function TechnologyPage() {
  const { L, t: tr } = useT();
  const t = L(techContent);

  return (
    <>
      <section className="relative isolate flex h-[560px] items-end overflow-hidden md:h-auto md:aspect-[1440/593]">
        <Image src={t.hero.image} alt={tr("Disassembled RUBA modules, patches and circuit boards laid out on a beige surface")} fill priority sizes="100vw" className="-z-10 object-cover" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/70 via-espresso/20 to-transparent" aria-hidden />
        <div className="mx-auto w-full max-w-[1440px] px-6 pb-14 text-cream md:px-10 md:pb-10 lg:px-[121px] lg:pb-[64px]">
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
        <SectionNav anchors={t.anchors} />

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
      {/* Figma 3872:46234 — full-width band in the video's own brown, so the product sits on the
          section itself (no card). mt cancels the white band's -74px overlap: brown starts where
          the white band ends, as in Figma. ≥1280: every block placed as in the 1440 × 855 frame
          (percentages of that frame); below: stacked. */}
      <section id="microcurrent" aria-labelledby="mc-title" className="mt-[74px] scroll-mt-28 overflow-hidden bg-[#7b6856] text-white">
        <div className="relative mx-auto max-w-[1440px] px-6 pb-12 pt-14 md:px-10 md:pt-16 xl:aspect-[1440/855] xl:p-0">
          {/* 3872:46243 */}
          <div className="relative z-10 xl:absolute xl:left-[7.639%] xl:top-[5.965%]">
            <h2 id="mc-title" className="font-display text-[36px] font-semibold leading-[1.55] text-white md:text-[52px]">
              {t.microcurrent.title}
            </h2>
            <p style={{ fontFamily: 'Inter, "DM Sans Variable", ui-sans-serif, system-ui, sans-serif' }} className="mt-4 text-[18px] font-medium leading-normal text-white md:mt-[31px] md:text-[20px]">
              {t.microcurrent.subtitle}
            </p>
            <p className="mt-4 max-w-[494px] text-[16px] leading-[1.55] text-white/80">{t.microcurrent.text}</p>
          </div>
          {/* 3872:46270 — icons 3872:46273 / 46280 / 46287 */}
          <ul className="relative z-10 mt-10 grid grid-cols-3 gap-x-[clamp(8px,3vw,32px)] md:flex md:flex-wrap md:gap-x-[32px] md:gap-y-6 xl:absolute xl:right-[7.5%] xl:top-[17.31%] xl:mt-0 xl:flex-nowrap">
            {t.microcurrent.features.map((f, i) => {
              const Icon = MICROCURRENT_ICONS[i];
              return (
                <li key={f.title} style={{ "--w": `${[140, 119, 120][i]}px` } as React.CSSProperties} className="flex min-w-0 flex-col items-center gap-[clamp(10px,3vw,16px)] text-center leading-normal md:w-(--w)">
                  {Icon && <Icon className="size-[clamp(38px,11.5vw,53.031px)] md:size-[53.031px]" />}
                  <span className="flex flex-col items-center gap-[3px] md:whitespace-nowrap">
                    <span className="whitespace-nowrap text-[clamp(11.5px,3.4vw,16px)] font-medium text-white md:text-[16px]">{f.title}</span>
                    <span className="text-[clamp(10px,2.9vw,12px)] text-white/80 md:text-[12px]">{f.sub}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <MicrocurrentActivation />
        </div>
      </section>

      {/* How it works on skin */}
      <section id="skin" aria-labelledby="skin-title" className="container-site scroll-mt-28 pt-(--space-band)">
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
        <ol className="trio trio-media mt-10 grid gap-8 md:grid-cols-3 lg:mt-[230px]">
          {t.skin.steps.map((st) => (
            <li key={st.n} className="flex flex-col items-start gap-4 sm:flex-row sm:gap-5 md:flex-col md:gap-4 xl:flex-row xl:gap-5">
              <Image src={st.image} alt="" width={159} height={144} className="w-[140px] shrink-0 rounded-[16px] md:w-[159px]" />
              <div className="min-w-0 pt-2">
                <span className="text-[16px] text-muted">{st.n}</span>
                <h3 className="mt-1 text-[20px] font-semibold text-heading">{st.title}</h3>
                <p className="mt-2 text-[13px] leading-[1.5] text-text-2">{st.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {/* FAQ */}
      <section aria-labelledby="tfaq" className="container-site grid gap-6 pt-(--space-major) lg:grid-cols-[401px_1fr] lg:gap-[48px] lg:px-16">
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
      <section className="container-site pb-(--space-major) pt-(--space-related)">
        <div className="grid items-center overflow-hidden rounded-[24px] bg-cream md:grid-cols-[1fr_420px]">
          <div className="p-8 md:p-16">
            <h2 className="font-display text-[30px] font-semibold text-heading md:text-[40px]">{t.cta.title}</h2>
            <p className="mt-3 text-[16px] text-text-2">{t.cta.text}</p>
            <Link href={t.cta.button.href} className="pill mt-8 bg-button-dark text-white">
              {t.cta.button.label}
            </Link>
          </div>
          <Image src={t.cta.image} alt={tr("RUBA device mounted on its patch")} width={420} height={317} sizes="(min-width: 768px) 420px, 100vw" className="h-auto w-full mix-blend-multiply" />
        </div>
      </section>
    </>
  );
}
