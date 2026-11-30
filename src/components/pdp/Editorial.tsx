"use client";

import Image from "@/components/ui/ResponsiveImage";
import { BrDesktop } from "@/components/ui/BrDesktop";
import type { CSSProperties, ReactNode } from "react";
import { editorial as eContent, outcomes as outcomesContent, study as studyContent, type OutcomeKey } from "@/content/pdp";
import { useT } from "@/i18n";
import { SampleFlag } from "@/components/ui/SampleFlag";

/**
 * Product detail editorial column — Figma "RUBA / SHOP / PRODUCT DETAIL / 625px" (3872:44884).
 * 14 stacked sections, each 625px wide with its own vertical gradient (values copied from Figma).
 * Text colours: primary #58382b (text/primary), secondary #76584a (text/secondary).
 */
const bg = {
  intro: "linear-gradient(180deg,#fdf0e8,#fcece3)",
  curiosity: "linear-gradient(180deg,#fcece3 0%,#dbbeb0 50%,#d1ae9c 67%,#c19f8d 83%,#d1b6a7 100%)",
  technology: "linear-gradient(180deg,#d1b6a7 0%,#f4e0d4 17%,#e9cfc1 100%)",
  conditioning: "linear-gradient(180deg,#e9cfc1 0%,#f5ded5 17%,#f6e3d7 33%,#f5e0d6 50%,#f2ddd3 67%,#eed5cb 83%,#f1dfd8 100%)",
  lifestyle: "linear-gradient(180deg,#f1dfd8,#f3e1da)",
  clinical: "linear-gradient(180deg,#f3e1da 0%,#f4ddd3 17%,#eed0c4 33%,#e8c8b8 50%,#ebccbf 67%,#efd1c4 83%,#ebc9b7 100%)",
  results: "linear-gradient(180deg,#ebc9b7,#eed5ca)",
  who: "linear-gradient(180deg,#eed5ca 0%,#f1d9d0 17%,#f0d8ce 33%,#edd5cc 50%,#ead0c6 67%,#e4c8bd 83%,#ebd7ce 100%)",
  benefits: "linear-gradient(180deg,#ebd7ce 0%,#ebd7ce 67%,#f7e1d8 83%,#f3dbcf 100%)",
  device: "linear-gradient(180deg,#f3dbcf 0%,#fcf0e8 17%,#fdf2e9 33%,#f7e9e1 50%,#f6e6dd 67%,#f5e4db 83%,#f3e1d6 100%)",
  why: "linear-gradient(180deg,#f3e1d6 0%,#f8e6dd 17%,#fae8e1 33%,#fcebe3 50%,#fdf0e8 67%,#fbece3 83%,#fceee7 100%)",
  method: "linear-gradient(180deg,#fceee7,#fbefe9)",
  safety: "linear-gradient(180deg,#fbefe9 0%,#f7eae3 17%,#f6e7e0 33%,#f8eae3 100%)",
  included: "linear-gradient(180deg,#f8eae3 0%,#fff2ea 17%,#fef1e9 100%)",
};

function Section({ id, style, children, className = "" }: { id?: string; style: string; children: ReactNode; className?: string }) {
  return (
    <section id={id} style={{ backgroundImage: style } as CSSProperties} className={`relative scroll-mt-28 overflow-hidden text-center ${className}`}>
      {children}
    </section>
  );
}

const H2 = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <h2 className={`font-display text-[34px] font-bold leading-[1.1] text-text md:text-[47px] ${className}`}>{children}</h2>
);

function Check({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`size-[19px] shrink-0 ${className}`} aria-hidden>
      <circle cx="10" cy="10" r="9.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M6 10.4l2.6 2.6L14.2 7.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Editorial({ onExplore }: { onExplore: (k?: OutcomeKey) => void }) {
  const { L, t } = useT();
  const e = L(eContent);
  const outcomes = L(outcomesContent);
  const study = L(studyContent);
  const max = Math.max(...outcomes.map((o) => o.value));
  return (
    <div className="mx-auto w-full max-w-[625px]">
      {/* 01 Brand intro */}
      <Section style={bg.intro} className="pb-[22px] pt-[27px]">
        <p className="px-4 text-[24px] font-semibold leading-[1.25] text-text-2 md:text-[32px]">{e.intro.quote}</p>
        <Image src={e.intro.image} alt={t("RUBA main module with two patch wings")} width={625} height={370} className="mt-[41px] h-auto w-full" />
        <p className="mt-[22px] text-[21px] font-medium leading-[32px] text-text-2 md:text-[26px]">
          {e.intro.sub[0]}
          <BrDesktop />
          {e.intro.sub[1]}
        </p>
        <H2 className="mt-4 md:text-[50px]">
          {e.intro.title[0]}
          <br />
          {e.intro.title[1]}
        </H2>
      </Section>

      {/* 02 Curiosity & promise */}
      <Section style={bg.curiosity} className="pb-[84px] pt-[43px]">
        <h2 className="px-4 text-[24px] font-semibold leading-[1.3] text-text md:text-[32px]">
          {e.curiosity.title[0]}
          <br />
          {e.curiosity.title[1]}
        </h2>
        <Image src={e.curiosity.image} alt={t("A hand holding the RUBA device")} width={625} height={562} className="mt-[11px] h-auto w-full" />
        <div className="-mt-1 space-y-[44px] px-6 text-[21px] leading-[1.25] text-text-2 md:text-[26px]">
          {e.curiosity.lines.map((l, i) => (
            <p key={i} className={i === 1 ? "font-semibold text-text" : ""}>
              {l.map((x, k) => (
                <span key={k} className="block">
                  {x}
                </span>
              ))}
            </p>
          ))}
          <p className="text-[24px] font-bold text-text md:text-[30px]">
            {e.curiosity.claim[0]}
            <br />
            {e.curiosity.claim[1]}
          </p>
        </div>
        <a
          href="#technology"
          className="mx-[30px] mt-[62px] flex h-[81px] items-center justify-center rounded-[16px] bg-cream/80 text-[24px] font-bold text-text shadow-[0_8px_22px_rgb(89_56_43/0.12)] transition-transform hover:-translate-y-0.5 md:text-[31px]"
        >
          {e.curiosity.cta}
        </a>
      </Section>

      {/* 03 RUBA technology */}
      <Section id="technology" style={bg.technology} className="px-5 pb-[140px] pt-[39px]">
        <p className="text-[19px] leading-[29.5px] text-text-2 md:text-[23px]">
          {e.technology.lead[0]}
          <BrDesktop />
          {e.technology.lead[1]}
        </p>
        <H2 className="mt-3">{e.technology.title}</H2>
        <figure className="mt-[61px] overflow-hidden rounded-[8px] bg-[#6e5244]">
          <Image src={e.technology.interview.image} alt={`${e.technology.interview.name} — ${e.technology.interview.credential}`} width={587} height={313} className="h-auto w-full" />
          <figcaption className="px-6 py-4 text-[19px] font-medium leading-[1.4] text-cream md:text-[24px]">
            {e.technology.interview.statement[0]}
            <br className="hidden md:block" /> {e.technology.interview.statement[1]}
          </figcaption>
        </figure>
        <div className="mt-[29px] grid grid-cols-1 overflow-hidden rounded-[8px] sm:grid-cols-[249px_1fr]">
          <Image src={e.technology.artist.image} alt={t("Semi, makeup artist, wearing RUBA")} width={249} height={425} sizes="(min-width: 640px) 249px, 100vw" className="h-full w-full object-cover" />
          <div className="bg-[#7d6052] p-8 text-left text-cream sm:px-[39px] sm:pt-[46px]">
            <span className="inline-block rounded-full border border-cream/70 px-5 py-2 text-[15px]">{e.technology.artist.pill}</span>
            <p className="mt-4 text-[20px] font-semibold leading-[1.3] md:text-[22px]">{e.technology.artist.quote}</p>
            {e.technology.artist.body.map((b) => (
              <p key={b} className="mt-4 text-[16px] leading-[1.4] text-cream/85 md:text-[17px]">
                {b}
              </p>
            ))}
          </div>
        </div>
      </Section>

      {/* 04 Easy skin conditioning */}
      <Section style={bg.conditioning} className="px-5 pb-[66px] pt-[33px]">
        <p className="text-[21px] leading-[1.4] text-text-2 md:text-[26px]">
          {e.conditioning.lead[0]}
          <BrDesktop />
          {e.conditioning.lead[1]}
        </p>
        <H2 className="mt-[42px] md:text-[52px]">
          {e.conditioning.title[0]}
          <br />
          {e.conditioning.title[1]}
        </H2>
        <ul className="mx-auto mt-[82px] flex max-w-[590px] flex-wrap justify-center gap-x-[10px] gap-y-[20px]">
          {[outcomes[2], outcomes[0], outcomes[4], outcomes[5], outcomes[3], outcomes[1]].map((o) => (
            <li key={o.key}>
              <button
                type="button"
                onClick={() => onExplore(o.key)}
                className="rounded-full bg-white/70 px-[11px] py-[7px] text-[16px] font-medium text-text-2 transition-colors hover:bg-white md:text-[17.4px]"
              >
                {o.label} <strong className="text-text">{o.sign}{o.value}%</strong>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-[56px] space-y-[10px] text-[12px] text-text-2 md:text-[13px]">
          {e.conditioning.footnotes.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </div>
      </Section>

      {/* 05 Everyday lifestyle */}
      <Section style={bg.lifestyle} className="py-[16px]">
        <Image src={e.lifestyle.image} alt={e.lifestyle.alt} width={608} height={1024} className="mx-auto h-auto w-full" />
      </Section>

      {/* 06 Clinical study */}
      <Section id="clinical" style={bg.clinical} className="pt-[98px]">
        <p className="text-[18px] font-medium text-text-2 md:text-[21px]">{e.clinical.eyebrow}</p>
        <h2 className="mt-5 px-4 text-[22px] font-semibold text-text md:text-[25px]">
          {e.clinical.title[0]}
          <span className="font-bold text-heading underline decoration-[#c2a792] decoration-2 underline-offset-4">{e.clinical.title[1]}</span>
        </h2>
        <Image src={e.clinical.image} alt={t("Model wearing RUBA on the cheek with microcurrent flow diagram")} width={625} height={641} className="mt-[16px] h-auto w-full" />
      </Section>

      {/* 07 Clinical results */}
      <Section style={bg.results} className="px-[23px] pb-[10px] pt-[24px]">
        <div className="rounded-[20px] bg-white/55 px-[30px] pb-6 pt-[52px] text-left shadow-[0_10px_24px_rgb(89_56_43/0.08)]">
          <h3 className="sr-only">{t("Clinical results after 4 weeks")}</h3>
          <ul className="space-y-[46px]">
            {outcomes.map((o) => (
              <li key={o.key}>
                <button type="button" onClick={() => onExplore(o.key)} className="group block w-full text-left">
                  <span className="font-display flex items-start justify-between gap-4 text-text">
                    <span className="text-[19px] font-bold leading-[1.25] md:text-[21.5px]">
                      {o.label} <span className="font-sans text-[13px] font-normal text-text-2">{t("(After 4 weeks)")}</span>
                    </span>
                    <span className="mt-[30px] text-[30px] font-bold leading-none md:text-[35.6px]">
                      {o.sign}
                      {o.value}
                      <span className="text-[20px]">%</span>
                    </span>
                  </span>
                  <span className="mt-[-6px] block h-[7px] w-[50px] rounded-full bg-[#d9c3b6]" aria-hidden />
                  <span className="mt-[19px] block h-[7.5px] max-w-[335px]" aria-hidden>
                    <span
                      className="block h-full rounded-full bg-[linear-gradient(90deg,#eacbb6,#3d170d)] transition-[filter] group-hover:brightness-110"
                      style={{ width: `${(o.value / max) * 100}%` }}
                    />
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-[40px] text-center text-[11px] leading-[1.25] text-text-2">{study.short}</p>
          <p className="mt-2 text-center text-[11px] text-text-2">
            {t("Bar lengths are drawn to scale relative to the largest change (+42.3%). Grey marker = baseline.")}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onExplore("hydration")}
          className="pill my-6 bg-button-dark text-[17px] text-white"
        >
          {t("Explore results by area")}
        </button>
      </Section>

      {/* 08 Who it's for */}
      <Section style={bg.who} className="px-[53px] pb-[24px] pt-[65px] text-left">
        <H2 className="md:text-[42px]">{e.whoFor.title}</H2>
        <ul className="mt-[60px] space-y-[54px]">
          {e.whoFor.items.map((it) => (
            <li key={it} className="flex items-center gap-[19px] text-[18px] leading-[1.25] text-text-2 md:text-[22.5px]">
              <Check className="ml-[6px] text-text" />
              {it}
            </li>
          ))}
        </ul>
      </Section>

      {/* 09 Key benefits */}
      <Section style={bg.benefits} className="pb-[45px]">
        <Image src={e.benefits.image} alt={t("Model resting her head on her arm holding the RUBA charging cradle")} width={625} height={482} className="h-auto w-full" />
        <ul className="mx-[21px] mt-[7px] grid grid-cols-3 gap-[12px] rounded-[16px] bg-white/45 px-[20px] pb-[34px] pt-[25px]">
          {e.benefits.items.map((b) => (
            <li key={b.label}>
              <Image src={b.image} alt="" width={176} height={296} className="h-auto w-full rounded-[8px]" />
              <p className="mt-[22px] text-[17px] font-semibold text-text md:text-[21px]">{b.label}</p>
            </li>
          ))}
        </ul>
      </Section>

      {/* 10 Wearable microcurrent device */}
      <Section id="device" style={bg.device} className="pb-[70px] pt-[79px]">
        <H2 className="md:text-[40px]">
          {e.device.title[0]}
          <br />
          {e.device.title[1]}
        </H2>
        <p className="mt-2 text-[34px] font-bold text-[#c09682] md:text-[40px]">{e.device.subtitle}</p>
        <div className="relative mt-[46px] min-h-[430px] text-left max-md:min-h-[72cqw] max-md:[container-type:inline-size]">
          <Image src={e.device.image} alt={t("RUBA main module above the Core-Active patch")} width={444} height={430} className="absolute right-0 top-0 h-auto w-[71%]" />
          {e.device.parts.map((p, i) => (
            <div key={p.title} className={`relative z-10 ml-[58px] max-w-[260px] max-md:ml-[4cqw] max-md:max-w-[40cqw] ${i === 0 ? "pt-[79px] max-md:pt-[9cqw]" : "mt-[150px] max-md:mt-[17cqw]"}`}>
              <h3 className="text-[16px] font-bold leading-tight text-text min-[400px]:text-[17px] md:text-[23px] md:leading-normal">{p.title}</h3>
              <p className="text-[13px] text-text-2 md:text-[16px]">{p.sub}</p>
              <ul className="mt-2 space-y-1 text-[13px] leading-snug text-text-2 md:mt-3 md:text-[16px] md:leading-normal">
                {p.bullets.map((b) => (
                  <li key={b}>· {b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mx-[27px] mt-[70px] grid grid-cols-[244px_1fr] items-center overflow-hidden rounded-[16px] bg-[linear-gradient(132deg,#d6bbad_0%,#f2dfd4_34%,#fef4eb_80%)] text-left max-sm:grid-cols-1">
          <Image src={e.device.band.image} alt={t("Ultra-light RUBA modules floating beside a feather")} width={245} height={247} sizes="(min-width: 640px) 244px, 100vw" className="h-auto w-full" />
          <div className="p-6">
            <p className="text-[24px] font-semibold leading-[1.3] text-text md:text-[27px]">
              {e.device.band.lead[0]}
              <br />
              {e.device.band.lead[1]}
            </p>
            <p className="mt-5 text-[18px] font-semibold text-text-2 md:text-[21px]">{e.device.band.spec}</p>
          </div>
        </div>
        <div className="mt-[20px] space-y-1 px-6 text-[11px] text-text-2">
          {e.device.footnotes.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </div>
      </Section>

      {/* 11 Why a wearable device */}
      <Section id="why-wearable" style={bg.why} className="px-[32px] pb-[45px] pt-[47px]">
        <H2 className="md:text-[50px]">
          {e.why.title[0]}
          <span className="font-light">{e.why.title[1]}</span>
          <br />
          <span className="text-[#c09682]">{e.why.title[2]}</span>
          {e.why.title[3]}
        </H2>
        <p className="mt-[50px] text-[19px] leading-[1.4] text-text-2 md:text-[23px]">
          {e.why.lead[0]}
          <BrDesktop />
          <strong className="text-text">{e.why.lead[1]}</strong>
          {e.why.lead[2]}
        </p>
        <div className="mt-[110px] grid grid-cols-2 gap-[20px]">
          {e.why.compare.map((c, i) => (
            <figure key={c.label}>
              <Image src={c.image} alt={`${c.label} illustration on skin layers`} width={272} height={292} className="h-auto w-full rounded-[14px]" />
              <figcaption
                className={`mx-auto mt-[24px] w-fit rounded-full px-5 py-[7px] text-[15px] font-semibold md:text-[16px] ${
                  i === 0 ? "bg-white/70 text-text-2" : "bg-text text-cream"
                }`}
              >
                {c.label}
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-[30px] space-y-[8px] text-[12px] text-text-2 md:text-[13px]">
          {e.why.footnotes.map((f) => (
            <p key={f}>{f}</p>
          ))}
        </div>
      </Section>

      {/* 12 Precision microcurrent delivery */}
      <Section style={bg.method} className="px-[32px] py-[18px]">
        <div className="rounded-[20px] bg-[linear-gradient(135deg,#e8cfc4_7%,#f6e6df_46%,#fff4f0_79%)] px-[24px] pb-[52px] pt-[58px]">
          <h2 className="text-[26px] font-bold text-text md:text-[30px]">{e.method.title}</h2>
          <p className="text-[26px] font-bold text-[#c09682] md:text-[30px]">{e.method.subtitle}</p>
          <div className="mt-[47px] grid grid-cols-[233px_280px] items-center justify-center max-sm:grid-cols-1 max-sm:gap-4">
            <div className="rounded-[12px] border border-white/60 bg-[rgb(246_232_226/0.85)] px-5 pb-8 pt-[17px] text-text-2">
              <h3 className="text-[16px] font-semibold leading-[1.3]">
                {e.method.conventional.title[0]}
                <br />
                {e.method.conventional.title[1]}
              </h3>
              <Image src={e.method.conventional.image} alt={t("Handheld device")} width={55} height={150} className="mx-auto mt-[11px]" />
              <ul className="mt-[16px] divide-y divide-[#d9c3b6] text-[15px] leading-[1.35]">
                {e.method.conventional.points.map((p) => (
                  <li key={p} className="py-3">
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-[12px] border-[1.2px] border-muted bg-[#fef9f6] px-5 pb-10 pt-[22px] text-text shadow-[0_8px_22px_rgb(89_56_43/0.12)]">
              <h3 className="text-[22px] font-bold leading-[1.25]">
                {e.method.ruba.title[0]}
                <br />
                {e.method.ruba.title[1]}
              </h3>
              <Image src={e.method.ruba.image} alt={t("RUBA patch top view")} width={210} height={100} className="mx-auto mt-[22px]" />
              <ul className="mt-[18px] space-y-[26px] text-[16px] font-medium leading-[1.3]">
                {e.method.ruba.points.map((p) => (
                  <li key={p} className="flex flex-col items-center gap-2">
                    <Check className="size-[22px] text-[#c09682]" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* 13 Daily use safety */}
      <Section style={bg.safety} className="px-[40px] pb-[100px] pt-[93px]">
        <span className="inline-block rounded-full border border-text/40 px-5 py-[7px] text-[18px] font-medium text-text-2">{e.safety.pill}</span>
        <H2 className="mt-[12px] md:text-[44px]">
          {e.safety.title[0]}
          <br />
          {e.safety.title[1]}
          <span className="text-[#c09682]">{e.safety.title[2]}</span>
        </H2>
        <p className="mx-auto mt-[36px] max-w-[451px] text-[17px] leading-[1.4] text-text-2 max-md:[text-wrap:balance] md:text-[19px]">{e.safety.lead}</p>
        <div className="mt-[26px] grid grid-cols-[293px_1fr] items-center gap-[40px] max-sm:grid-cols-1">
          <Image src={e.safety.certificate} alt={t("Registration certificate issued by the Korean National Radio Research Agency")} width={341} height={481} sizes="(min-width: 640px) 293px, 100vw" className="h-auto w-full" />
          <div>
            <Image src={e.safety.flag} alt="" width={138} height={137} className="mx-auto" />
            <p className="mt-[14px] text-[21px] font-bold tracking-wider text-text">{e.safety.country}</p>
            <p className="text-[17px] leading-[1.3] text-text-2">
              {e.safety.status[0]}
              <br />
              {e.safety.status[1]}
            </p>
            <SampleFlag label="Claim to verify before launch" className="mt-3" />
          </div>
        </div>
      </Section>

      {/* 14 What's included */}
      <Section id="included" style={bg.included} className="px-[30px] pb-[96px] pt-[41px]">
        <H2 className="md:text-[44px]">{e.included.title}</H2>
        <div className="mt-[61px] rounded-[20px] bg-white px-[40px] pb-[50px] pt-[46px] text-left shadow-[0_10px_30px_rgb(89_56_43/0.08)]">
          <ol className="grid grid-cols-2 items-end gap-y-[40px] sm:grid-cols-[1fr_1fr]">
            {e.included.items.slice(0, 2).map((it) => (
              <li key={it.n} className="flex flex-col items-center gap-3">
                <span className="grid size-[18px] place-items-center rounded-full bg-text text-[12px] font-semibold text-white">{it.n}</span>
                <Image src={it.image} alt={it.label} width={it.w} height={it.h} />
              </li>
            ))}
            <li className="flex flex-col items-center gap-3">
              <span className="grid size-[18px] place-items-center rounded-full bg-text text-[12px] font-semibold text-white">3</span>
              <Image src={e.included.items[2].image} alt={e.included.items[2].label} width={225} height={130} />
            </li>
            <li className="flex items-end justify-center gap-[10px]">
              {e.included.items.slice(3).map((it) => (
                <div key={it.n} className="flex flex-col items-center gap-3">
                  <span className="grid size-[18px] place-items-center rounded-full bg-text text-[12px] font-semibold text-white">{it.n}</span>
                  <Image src={it.image} alt={it.label} width={it.w} height={it.h} />
                </div>
              ))}
            </li>
          </ol>
          <ul className="mt-[48px] grid grid-cols-1 gap-x-6 gap-y-[14px] sm:grid-cols-2">
            {e.included.items.map((it) => (
              <li key={it.n} className="flex items-center gap-3 text-[17px] font-semibold text-text md:text-[19.5px]">
                <span className="grid size-[19px] shrink-0 place-items-center rounded-full bg-text text-[12px] text-white">{it.n}</span>
                {it.label}
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
