import Link from "next/link";

/**
 * Honest placeholder for routes whose Figma design exists but that need a backend
 * (accounts, orders) or were deferred in this build. Keeps every nav/footer link working.
 */
export function PendingPage({ title, text, figma }: { title: string; text: string; figma: string }) {
  return (
    <div className="container-site pb-28 pt-[150px] text-center md:pt-[180px]">
      <h1 className="font-display text-[40px] font-semibold text-heading md:text-[56px]">{title}</h1>
      <p className="mx-auto mt-4 max-w-[560px] text-[17px] leading-[1.6] text-text-2">{text}</p>
      <p className="mt-3 text-[13px] text-muted">Design reference: Figma {figma}</p>
      <div className="mt-10 flex justify-center gap-4">
        <Link href="/shop" className="pill bg-button-dark text-white">
          Shop RUBA
        </Link>
        <Link href="/support/faq#contact" className="pill border border-heading text-heading">
          Contact support
        </Link>
      </div>
    </div>
  );
}
