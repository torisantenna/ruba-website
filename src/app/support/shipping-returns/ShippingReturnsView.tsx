"use client";

import Image from "@/components/ui/ResponsiveImage";
import Link from "next/link";
import { shipping as sContent } from "@/content/support";
import { SectionHead, SupportHeader } from "@/components/support/SupportHeader";
import { useT } from "@/i18n";

export function ShippingReturnsView() {
  const { L, t } = useT();
  const s = L(sContent);
  return (
    <>
      <SupportHeader title={s.title} subtitle={s.subtitle} />
      <div className="container-site space-y-24 pb-24 pt-16 md:space-y-[110px] md:pb-[120px] md:pt-[90px]">
        <section aria-labelledby="ship-info">
          <SectionHead eyebrow={s.info.eyebrow} title={s.info.title} />
          <ul className="mt-10 grid gap-6 md:grid-cols-3">
            {s.info.cards.map((c) => (
              <li key={c.title} className="flex items-center gap-5 rounded-[20px] bg-cream p-6 md:block md:p-8">
                <Image src={c.image} alt="" width={113} height={113} className="size-[76px] shrink-0 min-[400px]:size-[88px] md:size-[113px]" />
                <div className="min-w-0">
                  <h3 className="text-[20px] font-semibold text-heading md:mt-4 md:text-[24px]">{c.title}</h3>
                  <p className="mt-1 text-[15px] leading-[1.5] text-text-2 md:mt-2 md:text-[16px]">{c.text}</p>
                </div>
              </li>
            ))}
          </ul>
          <ul className="mt-6 space-y-4">
            {s.info.links.map((l) => (
              <li key={l.title}>
                <Link href={l.href} className="flex items-center gap-6 rounded-[20px] border border-[#e3d2c7] px-6 py-5 transition-colors hover:bg-cream">
                  <Image src={l.image} alt="" width={89} height={89} className="size-16 md:size-[89px]" />
                  <span className="flex-1">
                    <span className="block text-[20px] font-semibold text-heading md:text-[24px]">{l.title}</span>
                    <span className="text-[15px] text-text-2 md:text-[16px]">{l.text}</span>
                  </span>
                  <span aria-hidden className="text-[28px] text-heading">
                    ↗
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="delivery">
          <div className="flex items-end justify-between gap-6">
            <SectionHead eyebrow={s.delivery.eyebrow} title={s.delivery.title} />
            <Image src={s.delivery.image} alt="" width={215} height={269} className="hidden md:block" />
          </div>
          <ol className="mt-10 grid grid-cols-5 gap-2 md:mt-6">
            {s.delivery.stages.map((st, i) => (
              <li key={st.label} className="relative flex flex-col items-center text-center">
                {i < s.delivery.stages.length - 1 && <span aria-hidden className="absolute left-1/2 top-6 h-px w-full bg-[#d6c4b8] min-[420px]:top-8 sm:top-[40px] md:top-[60px]" />}
                <Image src={st.image} alt="" width={120} height={120} className="relative z-10 size-12 rounded-full bg-ivory min-[420px]:size-16 sm:size-20 md:size-[120px]" />
                <span className="mt-3 text-[12px] font-medium leading-tight text-heading min-[420px]:text-[13px] md:text-[20px] md:leading-normal">{st.label}</span>
              </li>
            ))}
          </ol>
          <h3 className="font-display mt-20 text-[24px] font-semibold text-heading md:text-[32px]">{s.delivery.estimatesTitle}</h3>
          <ul className="mt-6 grid gap-4 md:grid-cols-3">
            {s.delivery.estimates.map((e) => (
              <li key={e.country} className="rounded-[20px] bg-cream p-6">
                <span aria-hidden className="text-[32px]">
                  {e.flag}
                </span>
                <p className="mt-2 text-[18px] text-text-2 md:text-[20px]">{e.country}</p>
                <p className="text-[22px] font-semibold text-heading md:text-[24px]">{e.time}</p>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-[14px] text-text-2 md:text-[16px]">{s.delivery.note}</p>
        </section>

        <section aria-labelledby="returns">
          <SectionHead eyebrow={s.returns.eyebrow} title={s.returns.title} />
          <div className="mt-10 grid items-center gap-6 rounded-[24px] bg-cream p-8 lg:grid-cols-[1fr_597px] md:p-[58px]">
            <div>
              <h3 className="font-display text-[26px] font-semibold text-heading md:text-[32px]">{s.returns.conditionsTitle}</h3>
              <p className="mt-3 text-[16px] leading-[1.6] text-text-2 md:text-[18px]">{s.returns.conditionsText}</p>
              <ul className="mt-6 space-y-3 text-[16px] text-text md:text-[18px]">
                {s.returns.conditions.map((c) => (
                  <li key={c} className="flex gap-3">
                    <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-heading" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
            <Image src={s.returns.image} alt="" width={597} height={256} className="h-auto w-full" />
          </div>
          <div className="mt-6 rounded-[24px] bg-cream p-8 md:p-[58px]">
            <h3 className="font-display text-[26px] font-semibold text-heading md:text-[32px]">{s.returns.processTitle}</h3>
            <p className="mt-3 text-[16px] text-text-2 md:text-[18px]">{s.returns.processText}</p>
            <ol className="mt-8 grid gap-5 md:mt-10 md:grid-cols-5 md:gap-6">
              {s.returns.process.map((p, i) => (
                <li key={p.title} className="flex items-center gap-4 md:block md:text-center">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-heading text-[17px] font-semibold text-cream md:mx-auto md:size-14 md:text-[18px]">{i + 1}</span>
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold tracking-wide text-heading md:mt-4 md:text-[16px]">{p.title}</p>
                    <p className="mt-0.5 text-[14px] text-text-2 md:mt-1 md:text-[16px]">{p.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link href="/support/faq#contact" className="pill mt-10 bg-button-dark text-[17px] text-white">
              {t("Start a return")}
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
