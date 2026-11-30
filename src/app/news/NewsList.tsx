"use client";

import Image from "@/components/ui/ResponsiveImage";
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useT } from "@/i18n";
import {
  NEWS_PAGE_SIZE,
  newsCategories,
  newsHero,
  newsUi,
  searchText,
  sortedNews,
  type NewsArticle,
  type NewsCategory,
} from "@/content/news";

/**
 * RUBA News — Figma "News" (frame 3872:47355): hero 3872:47356, search 3872:47372,
 * category chips 3872:47379, article rows 3872:47382…, pagination 3872:47434.
 *
 * Filtering, search and paging are client-side over src/content/news.ts. State is mirrored to the
 * URL (?category=&q=&page=) with replaceState, so it survives back/forward without a reload.
 * The market (and so the language) is never stored here — it comes from the global store.
 */
type Cat = "all" | NewsCategory;
const CATS = newsCategories.map((c) => c.key);
const isCat = (v: string | null): v is Cat => !!v && (CATS as string[]).includes(v);
const norm = (s: string) => s.normalize("NFKC").toLowerCase().trim();
const fill = (s: string, vars: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m));

const INDEX = sortedNews.map((a) => ({ a, text: searchText(a) }));

function ExternalIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 2.5h4v4" />
      <path d="M13.5 2.5 7 9" />
      <path d="M12 9.5V13a.5.5 0 0 1-.5.5h-8A.5.5 0 0 1 3 13V5a.5.5 0 0 1 .5-.5H7" />
    </svg>
  );
}

/** Figma "interface-arrows-left-circle-2" (Streamline Core), redrawn as an inline icon. */
function CircleArrow({ dir }: { dir: "left" | "right" }) {
  return (
    <svg viewBox="0 0 14 14" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={dir === "right" ? "rotate-180" : ""}>
      <circle cx="7" cy="7" r="6.5" />
      <path d="M7.5 4.5 5 7l2.5 2.5" />
      <path d="M5 7h4" />
    </svg>
  );
}

export function NewsList() {
  const { lang, zh } = useT();
  const ui = newsUi(lang);
  const dateFmt = useMemo(() => new Intl.DateTimeFormat(lang, { year: "numeric", month: zh ? "long" : "short", day: "numeric", timeZone: "Asia/Seoul" }), [lang, zh]);

  const [cat, setCat] = useState<Cat>("all");
  const [draft, setDraft] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLDivElement>(null);
  const restored = useRef(false);

  // Restore ?category=&q=&page= once (deep links, back/forward). No reload, no scroll.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const c = p.get("category");
    const q = p.get("q") ?? "";
    const pg = Number(p.get("page"));
    if (isCat(c)) setCat(c);
    if (q) {
      setDraft(q);
      setQuery(q);
    }
    if (Number.isInteger(pg) && pg > 1) setPage(pg);
    restored.current = true;
  }, []);

  const results = useMemo(() => {
    const terms = norm(query).split(/\s+/).filter(Boolean);
    return INDEX.filter(({ a, text }) => (cat === "all" || a.category === cat) && terms.every((t) => text.includes(t))).map(({ a }) => a);
  }, [cat, query]);

  const pages = Math.max(1, Math.ceil(results.length / NEWS_PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = results.slice((current - 1) * NEWS_PAGE_SIZE, current * NEWS_PAGE_SIZE);

  // Mirror state to the URL without navigating.
  useEffect(() => {
    if (!restored.current) return;
    const p = new URLSearchParams(window.location.search);
    const set = (k: string, v: string | null) => (v ? p.set(k, v) : p.delete(k));
    set("category", cat === "all" ? null : cat);
    set("q", query || null);
    set("page", current > 1 ? String(current) : null);
    const qs = p.toString();
    const url = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    if (url !== `${window.location.pathname}${window.location.search}${window.location.hash}`) history.replaceState(history.state, "", url);
  }, [cat, query, current]);

  const chooseCat = (c: Cat) => {
    setCat(c);
    setPage(1);
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    setQuery(draft.trim());
    setPage(1);
  };
  const clear = () => {
    setDraft("");
    setQuery("");
    setPage(1);
  };
  const resetAll = () => {
    clear();
    setCat("all");
  };
  const goTo = useCallback(
    (n: number) => {
      setPage(n);
      // Bring the list start into view only when it has scrolled above the header.
      const el = listTop.current;
      if (el && el.getBoundingClientRect().top < 96) {
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top - 120, behavior: reduce ? "auto" : "smooth" });
      }
    },
    [],
  );

  const summaryLine = query ? fill(ui.resultsFor, { n: results.length, q: query }) : fill(ui.results, { n: results.length });

  return (
    <>
      {/* Hero — Figma 3872:47356 (1440 × 584) + title block 3872:47357 */}
      <section className="relative isolate flex h-[440px] items-end overflow-hidden md:h-[584px]">
        <Image src={newsHero} alt={ui.heroAlt} fill priority sizes="100vw" className="-z-10 object-cover object-center" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-hero-shade/40 via-hero-shade/10 to-transparent" />
        <div className="container-site pb-12 text-white md:pb-[100px]">
          <h1 className="font-display text-[44px] font-semibold leading-[1.1] md:text-[64px] md:leading-[80px]">{ui.title}</h1>
          <p className="mt-2 max-w-[400px] text-[18px] leading-[1.55] text-pretty md:text-[24px]">{ui.description}</p>
        </div>
      </section>

      <div className="container-site pb-(--space-major) pt-(--space-band)">
        {/* Search — Figma 3872:47372 */}
        <form role="search" onSubmit={submit} className="relative flex h-[56px] items-center gap-3 rounded-[16px] border border-[#e7dcd7] bg-[#fffaf7] pl-4 pr-2 md:h-[65px] md:pl-5 md:pr-[11px]">
          <svg viewBox="0 0 22 22" width="22" height="22" aria-hidden className="shrink-0 text-[#6c5850]" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
            <circle cx="9.5" cy="9.5" r="6.5" />
            <path d="m14.5 14.5 5 5" />
          </svg>
          <label htmlFor="news-q" className="sr-only">
            {ui.searchLabel}
          </label>
          <input
            id="news-q"
            type="search"
            enterKeyHint="search"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={ui.searchPlaceholder}
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-text outline-none placeholder:text-[#6c5850] md:text-[20px] lg:text-[24px] [&::-webkit-search-cancel-button]:hidden"
          />
          {draft && (
            <button type="button" onClick={clear} aria-label={ui.clear} className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-[#efe4dd] hover:text-heading">
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="m4 4 8 8M12 4l-8 8" />
              </svg>
            </button>
          )}
          <button type="submit" className="h-[41px] shrink-0 rounded-full bg-[#53433d] px-5 text-[14px] font-medium text-white transition-colors hover:bg-heading md:w-[124px] md:px-0 md:text-[16px]">
            {ui.search}
          </button>
        </form>

        {/* Category chips — Figma 3872:47379 */}
        <div role="group" aria-label={ui.categories} className="mt-8 flex flex-wrap gap-2.5 md:mt-[54px] md:gap-[32px]">
          {newsCategories.map((c) => {
            const active = cat === c.key;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={active}
                onClick={() => chooseCat(c.key)}
                className={`h-[40px] touch-manipulation rounded-full border-[1.5px] px-[18px] text-[15px] font-medium transition-[background-color,color,border-color] duration-300 md:h-[51px] md:px-[30px] md:text-[24px] ${
                  active
                    ? "border-transparent bg-[linear-gradient(154.69deg,#c2a792_0%,rgb(133_84_53/0.9)_100%)] text-white"
                    : "border-[#a77e67] bg-transparent text-muted hover:bg-[#a77e67]/[0.08] hover:text-heading"
                }`}
              >
                {zh ? c.zh : c.en}
              </button>
            );
          })}
        </div>

        <div ref={listTop} className="scroll-mt-[120px]" />
        <p className="sr-only" aria-live="polite">
          {summaryLine}
        </p>

        {/* Article list — Figma rows 3872:47382 … 3872:47433 */}
        <ul
          key={`${cat}|${query}|${current}|${lang}`}
          className="mt-8 border-b border-[#e3d2c7] md:mt-[54px]"
          style={{ animation: "ruba-fade 260ms cubic-bezier(0.22, 1, 0.36, 1) both" }}
        >
          {visible.map((a) => (
            <Row key={a.id} a={a} ui={ui} zh={zh} date={a.date ? dateFmt.format(new Date(`${a.date}T00:00:00+09:00`)) : null} />
          ))}
          {visible.length === 0 && (
            <li className="border-t border-[#e3d2c7] py-16 text-center">
              <p className="font-display text-[22px] font-semibold text-heading md:text-[26px]">{ui.emptyTitle}</p>
              <p className="mt-2 text-[16px] text-text-2">{ui.emptyText}</p>
              <button type="button" onClick={resetAll} className="mt-6 h-11 rounded-full border border-[#a77e67] px-6 text-[15px] font-medium text-heading transition-colors hover:bg-[#a77e67]/[0.08]">
                {ui.reset}
              </button>
            </li>
          )}
        </ul>

        {/* Pagination — Figma 3872:47434 */}
        {results.length > 0 && (
          <nav aria-label={ui.pagination} className="mt-10 flex items-center justify-center gap-3 md:mt-[96px]">
            <button
              type="button"
              onClick={() => goTo(current - 1)}
              disabled={current === 1}
              aria-label={ui.previous}
              className="grid size-10 place-items-center rounded-full text-heading transition-colors hover:bg-[#efe4dd] disabled:cursor-not-allowed disabled:text-[#cdbfb6] disabled:hover:bg-transparent"
            >
              <CircleArrow dir="left" />
            </button>
            <ol className="flex items-center gap-1">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => goTo(n)}
                    aria-current={n === current ? "page" : undefined}
                    aria-label={fill(ui.page, { n })}
                    className={`grid h-10 min-w-10 place-items-center rounded-full px-2 font-nav text-[18px] transition-colors md:text-[20px] ${
                      n === current ? "font-semibold text-black" : "text-muted hover:bg-[#efe4dd] hover:text-heading"
                    }`}
                  >
                    {n}
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => goTo(current + 1)}
              disabled={current === pages}
              aria-label={ui.next}
              className="grid size-10 place-items-center rounded-full text-heading transition-colors hover:bg-[#efe4dd] disabled:cursor-not-allowed disabled:text-[#cdbfb6] disabled:hover:bg-transparent"
            >
              <CircleArrow dir="right" />
            </button>
          </nav>
        )}
      </div>
    </>
  );
}

function Row({ a, ui, zh, date }: { a: NewsArticle; ui: ReturnType<typeof newsUi>; zh: boolean; date: string | null }) {
  const cat = newsCategories.find((c) => c.key === a.category)!;
  const title = zh ? a.title.zh : a.title.en;
  const source = a.kind === "official" ? ui.official : zh ? a.source.zh : a.source.en;
  const external = { href: a.url, target: "_blank", rel: "noopener noreferrer external" } as const;
  return (
    <li className="group border-t border-[#e3d2c7]">
      {/* Thumbnail left, article info right (Figma rows). On phones the summary + meta drop below
          so the 192 px-wide source image is never stretched past its natural size. */}
      <article className="grid grid-cols-[104px_minmax(0,1fr)] gap-x-4 gap-y-3 py-6 sm:grid-cols-[160px_minmax(0,1fr)] sm:gap-x-6 sm:gap-y-2 md:grid-cols-[192px_minmax(0,1fr)] md:gap-x-[60px] md:px-[38px] md:py-[36px]">
        <a {...external} tabIndex={-1} aria-hidden className="block aspect-[192/124] w-full self-start overflow-hidden rounded-[8px] bg-[#efe4dd] sm:row-span-2 sm:self-center">
          <Image
            src={a.image}
            alt=""
            width={192}
            height={124}
            sizes="(min-width: 768px) 192px, (min-width: 640px) 160px, 104px"
            className="size-full object-cover transition-transform duration-500 ease-(--ease-premium) group-hover:scale-[1.04]"
          />
        </a>
        <div className="min-w-0 self-center sm:self-end">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-medium text-point md:text-[14px]">
            <span>{zh ? cat.zh : cat.en}</span>
            {a.kind !== "press" && (
              <span className="rounded-full bg-[#efe4dd] px-2 py-0.5 text-[12px] text-text-2">{a.kind === "official" ? ui.official : ui.investor}</span>
            )}
          </p>
          <h2 className="mt-1.5 text-[17px] leading-[1.35] text-[#666] text-pretty sm:text-[20px] md:text-[24px] md:leading-[1.3]">
            <a {...external} className="transition-colors duration-300 group-hover:text-heading focus-visible:text-heading">
              {title}
              <span className="sr-only"> — {ui.opensNewTab}</span>
            </a>
          </h2>
        </div>
        <div className="col-span-2 min-w-0 sm:col-span-1 sm:col-start-2 sm:self-start">
          <p className="text-[15px] leading-[1.55] text-text-2 text-pretty md:text-[16px]">{zh ? a.summary.zh : a.summary.en}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted md:text-[14px]">
            <span className="font-medium text-text-2">{source}</span>
            {date && (
              <>
                <span aria-hidden>·</span>
                <time dateTime={a.date!}>{date}</time>
              </>
            )}
            <span aria-hidden>·</span>
            <span lang={zh ? "zh-Hant-TW" : "en"}>{ui.koreanOriginal}</span>
            <a {...external} className="ml-auto inline-flex items-center gap-1.5 font-medium text-heading underline-offset-4 hover:underline">
              {ui.readArticle}
              <ExternalIcon className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              <span className="sr-only"> — {ui.opensNewTab}</span>
            </a>
          </div>
        </div>
      </article>
    </li>
  );
}
