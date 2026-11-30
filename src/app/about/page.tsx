import type { Metadata } from "next";
import Image from "@/components/ui/ResponsiveImage";
import { about as a } from "@/content/about";

export const metadata: Metadata = {
  title: "About RUBA",
  description: "The story, philosophy and science behind RUBA — skincare that doesn’t ask you to pause your day.",
  alternates: { canonical: "/about" },
};

/** About RUBA — Figma 3872:46668. */
export default function AboutPage() {
  return (
    <>
      <section className="relative isolate flex h-[620px] items-end overflow-hidden md:h-[730px]">
        <Image src={a.hero.image} alt="Model resting on her arm beside the RUBA charging cradle" fill priority sizes="100vw" className="-z-10 object-cover object-[60%_center]" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-espresso/55 via-transparent to-transparent" />
        <div className="mx-auto w-full max-w-[1440px] px-6 pb-16 text-cream md:px-[125px] md:pb-[110px]">
          <h1 className="font-display text-[48px] font-semibold leading-none md:text-[64px]">{a.hero.title}</h1>
          <p className="mt-6 text-[19px] leading-[1.4] md:text-[24px]">
            {a.hero.text[0]}
            <br />
            {a.hero.text[1]}
          </p>
          <a href={a.hero.cta.href} className="mt-6 inline-block text-[16px] font-semibold tracking-wide underline-offset-8 hover:underline md:text-[20px]">
            {a.hero.cta.label}
          </a>
        </div>
      </section>

      <section id="philosophy" className="container-site grid scroll-mt-28 items-center gap-10 py-(--space-section) lg:grid-cols-[585px_1fr] lg:gap-[75px]">
        <Image src={a.intro.image} alt="A hand placing RUBA into a cosmetics pouch" width={585} height={643} className="h-auto w-full rounded-[16px]" />
        <div className="text-heading">
          <h2 className="font-display text-[44px] font-semibold md:text-[60px]">{a.intro.title}</h2>
          <p className="mt-5 text-[20px] font-medium md:text-[23px]">{a.intro.lead}</p>
          <p className="mt-4 max-w-[556px] text-[17px] leading-[1.6] text-text-2 md:text-[18.5px]">{a.intro.text}</p>
          <p className="font-display mt-10 text-[24px] font-semibold md:text-[28px]">{a.intro.tagline}</p>
        </div>
      </section>

      <section id="values" aria-labelledby="values-title" className="container-site scroll-mt-28 pb-(--space-section) text-center">
        <h2 id="values-title" className="font-display text-[34px] font-semibold text-heading md:text-[52px]">
          {a.values.title}
        </h2>
        <p className="mx-auto mt-4 max-w-[640px] text-[16px] leading-[1.6] text-text-2">{a.values.text}</p>
        <ul className="mt-12 grid gap-4 text-left md:grid-cols-2 md:gap-4">
          {a.values.items.map((v) => (
            <li key={v.title} className={`relative overflow-hidden rounded-[16px] ${v.wide ? "md:col-span-2" : ""}`}>
              <Image
                src={v.image}
                alt=""
                width={v.wide ? 1216 : 599}
                height={399}
                className="h-[320px] w-full object-cover md:h-[399px]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/45 via-black/5 to-transparent" />
              <div className="absolute bottom-8 left-8 text-cream md:left-[37px]">
                <h3 className="font-display text-[34px] font-semibold tracking-wide md:text-[43px]">{v.title}</h3>
                <p className="mt-1 text-[18px] md:text-[21.5px]">{v.text}</p>
              </div>
            </li>
          ))}
        </ul>
        <p className="mx-auto mt-[70px] max-w-[707px] text-[16px] leading-[1.6] text-text-2">
          {a.values.outro[0]} <br className="hidden md:block" />
          {a.values.outro[1]}
        </p>
        <p className="mt-6 text-[18px] text-text md:text-[20px]">{a.values.outroLead}</p>
        <p className="font-display mt-2 text-[30px] font-semibold text-heading md:text-[40px]">{a.values.outroTitle}</p>
      </section>

      <section id="science" aria-labelledby="science-title" className="scroll-mt-28 pb-(--space-major)">
        <div className="relative">
          <Image src={a.science.image} alt="RUBA modules, patches, cradle and packaging laid out on a brown surface" width={1440} height={561} sizes="100vw" className="h-[420px] w-full object-cover object-right md:h-auto" />
        </div>
        <div className="container-site -mt-[80px] relative md:-mt-[200px]">
          <h2 id="science-title" className="font-display text-[34px] font-semibold text-heading md:text-[52px] md:text-cream">
            {a.science.title}
          </h2>
          <p className="mt-4 max-w-[535px] text-[16px] leading-[1.6] text-text-2 md:text-cream/90">
            {a.science.text.map((l) => (
              <span key={l} className="block">
                {l}
              </span>
            ))}
          </p>
          <ol className="mt-24 grid grid-cols-2 gap-y-10 border-t border-[#d6c4b8] pt-10 text-center md:mt-[140px] md:grid-cols-4">
            {a.science.timeline.map((s, i) => (
              <li key={s.title} className="relative">
                <span aria-hidden className="absolute -top-[46px] left-1/2 size-3 -translate-x-1/2 rounded-full bg-rose ring-4 ring-ivory" />
                <span className="sr-only">Step {i + 1}: </span>
                <h3 className="text-[19px] font-semibold text-heading md:text-[21.5px]">{s.title}</h3>
                <p className="mt-2 text-[15px] leading-[1.4] text-text-2 md:text-[17px]">
                  {s.text[0]}
                  <br />
                  {s.text[1]}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
