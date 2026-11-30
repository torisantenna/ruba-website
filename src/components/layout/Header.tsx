"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { mainNav, type NavItem } from "@/config/site";
import { marketOrder, markets, type MarketCode } from "@/config/markets";
import { toast } from "@/components/ui/Toaster";
import { productsFor } from "@/data/products";
import { useStore } from "@/lib/store";
import { useT } from "@/i18n";
import { BagIcon, ChevronDown, CloseIcon, LogoRuba, MenuIcon, SearchIcon, UserIcon } from "@/components/icons";

/**
 * Floating pill navigation — Figma "Main Navbar" (2904:7051 / 2706:5394):
 * 1220 × 62, radius 31/50, bg rgba(249,246,242,.8), shadow 0 4 12 rgba(0,0,0,.15),
 * Pretendard SemiBold 16 #342a23, active indicator 2px #bab2a6 under the active item.
 * Submenus expand the pill downward (variants in 3650:25077).
 *
 * One shared sliding indicator: it sits under the hovered/focused item, or the item whose submenu
 * is open, and otherwise under the current page's item — never two bars at once.
 */
function isActive(pathname: string, item: NavItem) {
  if (item.href === "/shop") return pathname.startsWith("/shop");
  if (item.label === "About RUBA") return pathname.startsWith("/about") || pathname.startsWith("/news");
  if (item.label === "Support") return pathname.startsWith("/support");
  return pathname.startsWith(item.href);
}

export function Header() {
  const pathname = usePathname();
  const { count, market, setMarket, hydrated, signedIn, profile } = useStore();
  const { t } = useT();
  const changeMarket = (c: MarketCode) => {
    if (!setMarket(c)) toast(market.code === "tw" ? "付款處理中，暫時無法變更國家。" : "Country is locked while your payment is processing.");
  };
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null); // desktop menu item under the mouse / focus
  const [mobileOpen, setMobileOpen] = useState(false);
  const [accordion, setAccordion] = useState<string | null>(null); // mobile menu: open submenu
  const [searchOpen, setSearchOpen] = useState(false);
  const [marketOpen, setMarketOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
    setSearchOpen(false);
    setHovered(null);
  }, [pathname]);

  // Opening the mobile menu expands the section you are in; closing it resets the accordion.
  useEffect(() => {
    setAccordion(mobileOpen ? (mainNav.find((n) => n.children && isActive(pathname, n))?.label ?? null) : null);
    if (mobileOpen) {
      setSearchOpen(false);
      setMarketOpen(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobileOpen]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setSearchOpen(false);
        setMarketOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const open = (label: string | null) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };
  const scheduleClose = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 140);
  };

  const submenu = mainNav.find((n) => n.label === openMenu)?.children;

  /* ---------- shared sliding indicator ---------- */
  const menuRef = useRef<HTMLUListElement>(null);
  const itemRefs = useRef<Record<string, HTMLLIElement | null>>({});
  const [bar, setBar] = useState<{ x: number | null; last: number; animate: boolean }>({ x: null, last: 0, animate: false });
  const target = hovered ?? openMenu ?? mainNav.find((item) => isActive(pathname, item))?.label ?? null;

  const place = useCallback(() => {
    const li = target ? itemRefs.current[target] : null;
    const x = li && li.offsetWidth ? li.offsetLeft + li.offsetWidth / 2 : null;
    setBar((b) => ({
      x,
      last: x ?? b.last,
      // slide only between two visible positions; otherwise fade in/out in place (no slide from 0)
      animate: b.x !== null && x !== null,
    }));
  }, [target]);

  useLayoutEffect(() => {
    place();
  }, [place]);

  useEffect(() => {
    const ro = new ResizeObserver(() => place());
    if (menuRef.current) ro.observe(menuRef.current);
    document.fonts?.ready.then(() => place());
    // The menu is display:none below 1280px; widening the window past that must re-measure the bar.
    window.addEventListener("resize", place);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", place);
    };
  }, [place]);

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 md:top-[18px] md:px-8 xl:px-0">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-20 focus:rounded-full focus:bg-cream focus:px-4 focus:py-2 focus:text-heading"
      >
        {t("Skip to content")}
      </a>
      <div
        className={`mx-auto w-full max-w-[1220px] rounded-[31px] bg-nav-bg shadow-nav backdrop-blur-md transition-[background-color] duration-300 ${
          scrolled ? "bg-[rgb(249_246_242/0.92)]" : ""
        }`}
        onMouseLeave={scheduleClose}
      >
        <nav aria-label={t("Main")} className="relative flex h-[56px] items-center px-3 min-[360px]:px-5 md:h-[62px] md:px-[30px]">
          <Link href="/" aria-label={t("RUBA home")} className="flex h-[39px] w-[90px] shrink-0 items-center text-nav min-[360px]:w-[105px]">
            <LogoRuba className="h-[22px] w-auto md:h-[26.2px]" />
          </Link>

          {/* Desktop menu (≥1280px; below that the icon row needs the space, so the tablet/mobile menu is used) — Figma x positions: Shop 339, About 430, Technology 574, Support 713 within the 1160 inner row */}
          <ul
            ref={menuRef}
            onMouseLeave={() => setHovered(null)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setHovered(null);
            }}
            className="absolute left-[369px] hidden items-center gap-[30px] xl:flex"
          >
            {mainNav.map((item) => {
              const active = isActive(pathname, item);
              const expanded = openMenu === item.label;
              return (
                <li
                  key={item.label}
                  ref={(el) => {
                    itemRefs.current[item.label] = el;
                  }}
                  className="relative"
                  onMouseEnter={() => open(item.children ? item.label : null)}
                  onPointerEnter={(e) => {
                    // the bar follows a real mouse only — a tap on a touch screen must not leave it stuck
                    if (e.pointerType === "mouse") setHovered(item.label);
                  }}
                  onFocus={() => {
                    setHovered(item.label);
                    open(item.children ? item.label : null);
                  }}
                >
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    aria-expanded={item.children ? expanded : undefined}
                    className="font-nav block p-[10px] text-[16px] font-semibold leading-normal whitespace-nowrap text-nav transition-opacity hover:opacity-70"
                  >
                    {t(item.label)}
                  </Link>
                </li>
              );
            })}
            {/* shared indicator — same 89 × 2 #bab2a6 bar, 12px below the items, slides between them */}
            <li
              aria-hidden
              role="presentation"
              className={`pointer-events-none absolute -bottom-[12px] left-0 h-[2px] w-[89px] rounded-full bg-indicator ${
                bar.x === null ? "opacity-0" : "opacity-100"
              } duration-[220ms] ease-in-out motion-reduce:transition-none ${bar.animate ? "transition-[transform,opacity]" : "transition-opacity"}`}
              style={{ transform: `translateX(${(bar.x ?? bar.last) - 44.5}px)` }}
            />
          </ul>

          <div className="ml-auto flex items-center gap-0 text-nav min-[360px]:gap-[2px] min-[400px]:gap-[8px] md:gap-[30px] xl:gap-[30px]">
            <button
              type="button"
              aria-label={t("Search products")}
              aria-expanded={searchOpen}
              onClick={() => {
                setSearchOpen((v) => !v);
                setOpenMenu(null);
                setMobileOpen(false);
              }}
              className="grid size-11 place-items-center rounded-full transition-opacity hover:opacity-70 md:size-9"
            >
              <SearchIcon />
            </button>
            <Link
              href="/cart"
              aria-label={`${t("Cart")}${hydrated && count ? ` (${count})` : ""}`}
              className="relative grid size-11 place-items-center rounded-full transition-opacity hover:opacity-70 md:size-9"
            >
              <BagIcon />
              {hydrated && count > 0 && (
                <span className="absolute right-0.5 top-1 grid min-w-[17px] md:-right-0.5 md:top-0 place-items-center rounded-full bg-heading px-1 text-[10px] font-semibold leading-[17px] text-cream">
                  {count}
                </span>
              )}
            </Link>
            <Link
              href={signedIn ? "/account#membership" : "/account"}
              aria-label={signedIn ? `${t("RUBA Passport")} · ${profile?.name ?? ""}` : t("Sign in to RUBA Passport")}
              className="relative grid size-11 place-items-center rounded-full transition-opacity hover:opacity-70 md:size-9"
            >
              <UserIcon />
              {hydrated && signedIn && <span aria-hidden className="absolute right-2 top-2 size-2 md:right-1 md:top-1 rounded-full bg-[#8c6047] ring-2 ring-[rgb(249_246_242)]" />}
            </Link>
            <MarketSwitcher
              value={market.code}
              open={marketOpen}
              setOpen={setMarketOpen}
              onChange={(c) => {
                changeMarket(c);
                setMarketOpen(false);
              }}
            />
            <button
              type="button"
              className="grid size-11 place-items-center md:size-9 xl:hidden"
              aria-label={mobileOpen ? t("Close menu") : t("Open menu")}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>
        </nav>

        {/* Desktop submenu row — expands the pill (Figma variants 2904:5434 etc.) */}
        <div
          className={`hidden overflow-hidden transition-[max-height,opacity] duration-300 ease-[var(--ease-premium)] xl:block ${
            submenu ? "max-h-20 opacity-100" : "max-h-0 opacity-0"
          }`}
          onMouseEnter={() => open(openMenu)}
        >
          <ul className="flex justify-center gap-[40px] pb-[14px] pt-[6px]">
            {submenu?.map((c) => (
              <li key={c.href + c.label}>
                <Link
                  href={c.href}
                  className="font-nav block p-[10px] text-[16px] font-medium text-muted transition-colors hover:text-nav"
                >
                  {t(c.label)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {searchOpen && <SearchPanel onClose={() => setSearchOpen(false)} />}
      </div>

      {/* Mobile / tablet menu (<1280px): full-width sheet under the pill, scrolls inside itself so it never
          leaves the screen; submenus are accordions; every row is a ≥48px touch target. */}
      <div
        id="mobile-menu"
        hidden={!mobileOpen}
        className="mx-auto mt-2 max-h-[calc(100dvh-84px)] w-full max-w-[1220px] overflow-y-auto overscroll-contain rounded-[24px] bg-cream px-5 pb-6 pt-4 shadow-nav md:max-h-[calc(100dvh-100px)] md:px-8 xl:hidden"
      >
        <ul className="divide-y divide-[#eadbd0]">
          {mainNav.map((item) => {
            const expanded = accordion === item.label;
            const active = isActive(pathname, item);
            return (
              <li key={item.label}>
                <div className="flex items-center">
                  <Link
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`font-nav flex min-h-[56px] flex-1 items-center text-[20px] font-semibold text-nav ${active ? "underline decoration-indicator decoration-2 underline-offset-[10px]" : ""}`}
                  >
                    {t(item.label)}
                  </Link>
                  {item.children && (
                    <button
                      type="button"
                      aria-expanded={expanded}
                      aria-controls={`m-sub-${item.href.replace(/\W/g, "")}`}
                      aria-label={`${t(item.label)} — ${expanded ? t("Close menu") : t("Open menu")}`}
                      onClick={() => setAccordion(expanded ? null : item.label)}
                      className="-mr-2 grid size-12 shrink-0 place-items-center rounded-full text-nav"
                    >
                      <ChevronDown className={`size-5 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  )}
                </div>
                {item.children && (
                  <div
                    id={`m-sub-${item.href.replace(/\W/g, "")}`}
                    className={`grid transition-[grid-template-rows] duration-300 ease-[var(--ease-premium)] motion-reduce:transition-none ${
                      expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
                    }`}
                  >
                    <ul className="overflow-hidden" inert={!expanded}>
                      {item.children.map((c) => (
                        <li key={c.href + c.label}>
                          <Link
                            href={c.href}
                            onClick={() => setMobileOpen(false)}
                            className="font-nav flex min-h-[44px] items-center pl-4 text-[16px] text-muted transition-colors hover:text-nav"
                          >
                            {t(c.label)}
                          </Link>
                        </li>
                      ))}
                      <li aria-hidden className="h-3" />
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-[#eadbd0] pt-5">
          <Link href={signedIn ? "/account#membership" : "/account"} onClick={() => setMobileOpen(false)} className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#d6c4b8] px-3 text-[14px] font-medium text-nav">
            <UserIcon className="size-5 shrink-0" />
            <span className="truncate">{signedIn ? t("RUBA Passport") : t("Sign in")}</span>
          </Link>
          <Link href="/cart" onClick={() => setMobileOpen(false)} className="flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-[#d6c4b8] px-3 text-[14px] font-medium text-nav">
            <BagIcon className="size-5 shrink-0" />
            <span className="truncate">
              {t("Cart")}
              {hydrated && count ? ` (${count})` : ""}
            </span>
          </Link>
        </div>

        <div className="mt-6">
          <p className="text-[13px] text-muted">{t("Country / Language / Currency")}</p>
          <div className="mt-2 grid grid-cols-3 gap-2" role="group" aria-label="Shipping country">
            {marketOrder.map((code) => (
              <button
                key={code}
                type="button"
                aria-pressed={market.code === code}
                disabled={!markets[code].enabled}
                onClick={() => changeMarket(code)}
                className={`min-h-[52px] rounded-[12px] border px-1 py-2 text-center text-[13px] leading-tight disabled:cursor-not-allowed disabled:opacity-50 ${
                  market.code === code ? "border-heading bg-heading text-cream" : "border-[#d6c4b8] text-nav"
                }`}
              >
                {markets[code].nativeLabel}
                <span className="block text-[11px] opacity-75">{markets[code].currency}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

/** "USD ⌄" pill — added per the Figma note "네비바에 언어변경 첨부해서" (add a language switch to the navbar). */
function MarketSwitcher({
  value,
  open,
  setOpen,
  onChange,
}: {
  value: MarketCode;
  open: boolean;
  setOpen: (v: boolean) => void;
  onChange: (c: MarketCode) => void;
}) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open, setOpen]);

  return (
    <div ref={ref} className="relative hidden sm:block">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={id}
        aria-label={`Shipping country and currency: ${markets[value].label}, ${markets[value].currency}`}
        onClick={() => setOpen(!open)}
        className="flex h-[24px] items-center gap-0.5 rounded-full border border-nav pl-2.5 pr-1.5 text-[11px] font-medium leading-none text-nav"
      >
        {markets[value].currency}
        <ChevronDown className="size-[14px]" />
      </button>
      {open && (
        <ul
          id={id}
          role="listbox"
          aria-label="Shipping country"
          className="absolute right-0 top-[calc(100%+12px)] w-[240px] overflow-hidden rounded-[16px] bg-cream py-2 shadow-nav"
        >
          {marketOrder.map((code) => markets[code]).map((m) => (
            <li key={m.code} role="option" aria-selected={m.code === value} aria-disabled={!m.enabled}>
              <button
                type="button"
                disabled={!m.enabled}
                onClick={() => onChange(m.code)}
                className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-[14px] ${
                  m.code === value ? "font-semibold text-heading" : "text-text-2"
                } enabled:hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-50`}
              >
                <span>
                  {m.nativeLabel}
                  <span className="block text-[12px] font-normal text-muted">{m.languageLabel}</span>
                </span>
                <span className="text-[12px] text-muted">
                  {m.symbol} {m.currency}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const { market } = useStore();
  const { t } = useT();
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => inputRef.current?.focus(), []);
  const results = q.trim()
    ? productsFor(market.code).filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()))
    : [];
  return (
    <div className="border-t border-black/5 px-5 pb-5 pt-4 md:px-[30px]">
      <form role="search" onSubmit={(e) => e.preventDefault()} className="flex items-center gap-3">
        <SearchIcon className="shrink-0 text-muted" />
        <label htmlFor="site-search" className="sr-only">
          {t("Search products")}
        </label>
        <input
          id="site-search"
          ref={inputRef}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("Search kits and patches")}
          className="w-full bg-transparent py-2 text-[16px] text-nav placeholder:text-muted focus:outline-none"
        />
        <button type="button" onClick={onClose} aria-label={t("Close search")} className="text-muted">
          <CloseIcon className="size-5" />
        </button>
      </form>
      {q.trim() && (
        <ul className="mt-3 space-y-1" aria-live="polite">
          {results.length === 0 && <li className="py-2 text-[14px] text-muted">{t("No products match")} “{q}”</li>}
          {results.map((p) => (
            <li key={p.slug}>
              <Link href={`/shop/${p.slug}`} className="block rounded-xl px-3 py-2 text-[15px] text-nav hover:bg-ivory">
                {p.name} <span className="text-muted">· {p.unitLabel}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
