"use client";

import { KeepHyphenated } from "@/components/ui/KeepHyphenated";
import Image from "@/components/ui/ResponsiveImage";
import { asset } from "@/lib/basePath";
import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, SearchIcon, CloseIcon } from "@/components/icons";
import { PAGE_SIZE, articles, newsCopy, sortArticles, type Article, type NewsCategory } from "@/content/news";
import { formatDate } from "@/content/commerce";
import { useStore } from "@/lib/store";

/**
 * RUBA News — Figma "News" (3590:39431, page 최종 / 3872:47355, Page 33).
 * Layout kept from the design: hero banner → search bar → category pills → list of
 * 192 × 124 thumbnails with the headline on the right → circular-arrow pagination.
 *
 * Data: verified coverage in src/content/news.ts. Category, search and page are real filters
 * over that data and are mirrored in the URL (?cat=&q=&page=) so back/forward keeps them.
 * External articles open in a new tab (noopener noreferrer), so this tab's market, filters
 * and page stay as they were.
 *
 * Hero image: clean original of the Figma News banner (3872:47356), 1971 × 798 (frame 1440 × 584);
 * the Figma overlay (bottom gradient + 20% warm tint) is applied in CSS, not baked into the file.
 */
const HERO_IMAGE: string | null = asset("/images/news/hero.png");

type Cat = "all" | NewsCategory;
const CATS: Cat[] = ["all", "brand", "insight", "science"];

function readUrl() {
  if (typeof window === "undefined") return { cat: "all" as Cat, q: "", page: 1 };
  const p = new URLSearchParams(window.location.search);
  const cat = (CATS as string[]).includes(p.get("cat") ?? "") ? (p.get("cat") as Cat) : "all";
  const page = Math.max(1, parseInt(p.get("page") ?? "1", 10) || 1);
  return { cat, q: p.get("q") ?? "", page };
}

const norm = (s: string) => s.normalize("NFKC").toLowerCase();

function matches(a: Article, q: string) {
  if (!q) return true;
  const hay = norm(
    [a.title.en, a.title.zh, a.originalTitle, a.summary.en, a.summary.zh, a.source.en, a.source.zh, ...a.keywords].join(" \u0001 "),
  );
  // every word must appear somewhere (so "RUBA pop-up" narrows instead of widening)
  return norm(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((w) => hay.includes(w));
}

export function NewsList() {
  const { market } = useStore();
  const t = newsCopy(market);
  const zh = market.code === "tw";
  const [cat, setCat] = useState<Cat>("all");
  const [draft, setDraft] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const listTop = useRef<HTMLDivElement>(null);
  const ready = useRef(false);

  // Restore state from the URL once (deep links, back/forward).
  useEffect(() => {
    const apply = () => {
      const s = readUrl();
      setCat(s.cat);
      setQ(s.q);
      setDraft(s.q);
      setPage(s.page);
    };
    apply();
    ready.current = true;
    window.addEventListener("popstate", apply);
    return () => window.removeEventListener("popstate", apply);
  }, []);

  const filtered = useMemo(
    () => sortArticles(articles).filter((a) => (cat === "all" || a.category === cat) && matches(a, q.trim())),
    [cat, q],
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const current = Math.min(page, pages);
  const visible = filtered.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  // Mirror state in the URL without navigating (no scroll jump, no reload).
  useEffect(() => {
    if (!ready.current) return;
    const p = new URLSearchParams();
    if (cat !== "all") p.set("cat", cat);
    if (q.trim()) p.set("q", q.trim());
    if (current > 1) p.set("page", String(current));
    const qs = p.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}`;
    if (next !== `${window.location.pathname}${window.location.search}`) window.history.replaceState(window.history.state, "", next);
  }, [cat, q, current]);

  const toTop = () => {
    const el = listTop.current;
    if (!el) return;
    const y = el.getBoundingClientRect().top + window.scrollY - 110;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
  };

  const goPage = (n: number) => {
    setPage(Math.min(Math.max(1, n), pages));
    toTop();
  };

  const runSearch = (value: string) => {
    setQ(value);
    setPage(1);
  };

  const fmt = (iso: string) => formatDate(iso, market, zh ? { year: "numeric", month: "2-digit", day: "2-digit" } : { year: "numeric", month: "short", day: "numeric" });

  return (
    <div lang={market.contentLocale}>
      {/* Hero — Figma 1440 × 584, title block at x 110 */}
      <section className="relative isolate flex h-[380px] items-end overflow-hidden md:h-auto md:aspect-[1440/584]">
        {HERO_IMAGE && <Image src={HERO_IMAGE} alt={t.heroAlt} fill priority sizes="100vw" className="-z-10 object-cover" />}
        {/* Figma 3872:47356 overlay layers, applied in CSS over the clean original */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10"
          style={{
            backgroundImage:
              "linear-gradient(180deg, rgba(36,21,11,0) 35.702%, rgba(36,21,11,0.5) 100%), linear-gradient(90deg, rgba(69,28,0,0.2) 0%, rgba(69,28,0,0.2) 100%)",
          }}
        />
        <div className="container-site pb-12 text-cream md:pb-12 lg:pb-[86px] xl:pb-[102px]">
          <h1 className="font-display text-[44px] font-semibold leading-[1.1] md:text-[64px] md:leading-[80px]">{t.title}</h1>
          <p className="mt-2 max-w-[360px] text-[17px] leading-[1.55] text-white [text-wrap:pretty] md:max-w-[400px] md:text-[24px]">{t.lead}</p>
        </div>
      </section>

      <div className="container-site pb-(--space-major) pt-12 md:pt-[80px]">
        {/* Search — Figma "Search notices" bar 1220 × 65 */}
        <form
          role="search"
          onSubmit={(e) => {
            e.preventDefault();
            runSearch(draft);
          }}
          className="flex h-[56px] items-center gap-2 rounded-[16px] border border-[#e7dcd7] bg-[#fffaf7] pl-4 pr-2 focus-within:border-[#a77e67] md:h-[65px] md:gap-3 md:pl-[22px] md:pr-3"
        >
          <SearchIcon aria-hidden className="size-5 shrink-0 text-[#6c5850] md:size-[22px]" />
          <label htmlFor="news-q" className="sr-only">
            {t.searchLabel}
          </label>
          <input
            id="news-q"
            type="search"
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              if (!e.target.value) runSearch("");
            }}
            placeholder={t.searchPh}
            enterKeyHint="search"
            className="h-full min-w-0 flex-1 bg-transparent text-[16px] text-ink-soft outline-none placeholder:text-[#6c5850] md:text-[22px] xl:text-[24px] [&::-webkit-search-cancel-button]:hidden"
          />
          {draft && (
            <button
              type="button"
              onClick={() => {
                setDraft("");
                runSearch("");
                document.getElementById("news-q")?.focus();
              }}
              aria-label={t.clear}
              className="grid size-9 shrink-0 place-items-center rounded-full text-muted hover:bg-[#f3e6dd] hover:text-heading"
            >
              <CloseIcon className="size-4" />
            </button>
          )}
          <button type="submit" className="h-10 shrink-0 rounded-full bg-[#53433d] px-5 text-[14px] font-medium text-white transition-colors hover:bg-heading md:h-[41px] md:w-[124px] md:px-0 md:text-[16px]">
            {t.search}
          </button>
        </form>

        {/* Category pills — Figma Group 1597880972 */}
        <div className="mt-8 flex gap-[clamp(4px,1.5vw,10px)] md:mt-[54px] md:flex-wrap md:gap-4" role="group" aria-label={t.categoriesLabel}>
          {CATS.map((c) => {
            const active = c === cat;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  if (active) return;
                  setCat(c);
                  setPage(1);
                }}
                className={`h-[44px] min-w-0 whitespace-nowrap rounded-full px-[clamp(8px,2.4vw,20px)] text-[clamp(11px,3.1vw,16px)] font-medium transition-colors duration-200 md:h-[51px] md:px-[38px] md:text-[22px] xl:text-[24px] ${
                  active
                    ? "bg-[linear-gradient(180deg,#c5a58f_0%,#8c6047_100%)] text-white"
                    : "border border-[#a77e67] text-[#95847b] hover:bg-[#f3e6dd] hover:text-[#8c6047]"
                }`}
              >
                {t.categories[c]}
              </button>
            );
          })}
        </div>

        <div ref={listTop} className="mt-8 flex flex-wrap items-baseline justify-between gap-2 md:mt-[50px]">
          <p className="text-[14px] text-text-2" aria-live="polite">
            {q.trim() ? t.resultsFor(filtered.length, q.trim()) : t.results(filtered.length)}
          </p>
          <p className="text-[12.5px] text-muted">{t.sourceNote}</p>
        </div>

        {/* Article list — Figma rows: thumbnail 192 × 124 r8 at x 38, headline at x 290 */}
        <ul key={`${cat}|${q}|${current}`} className="mt-4 border-t border-[#e3d2c7] animate-[ruba-fade_.35s_ease]">
          {visible.map((a) => (
            <ArticleRow key={a.id} a={a} t={t} zh={zh} fmt={fmt} />
          ))}
          {visible.length === 0 && (
            <li className="border-b border-[#e3d2c7] py-16 text-center">
              <p className="text-[18px] text-heading">{t.empty}</p>
              <p className="mt-1 text-[14px] text-text-2">{t.emptyHint}</p>
              <button
                type="button"
                onClick={() => {
                  setCat("all");
                  setDraft("");
                  runSearch("");
                }}
                className="mt-5 rounded-full border border-heading px-6 py-2 text-[14px] text-heading transition-colors hover:bg-heading hover:text-white"
              >
                {t.showAll}
              </button>
            </li>
          )}
        </ul>

        {/* Pagination — Figma circle arrows + page number */}
        {filtered.length > 0 && (
          <nav aria-label={t.pagination} className="mt-12 flex items-center justify-center gap-3 md:mt-[100px]">
            <button
              type="button"
              onClick={() => goPage(current - 1)}
              disabled={current === 1}
              aria-label={t.prev}
              className="grid size-9 place-items-center rounded-full border border-[#8c6047] text-[#8c6047] transition-colors hover:bg-[#f3e6dd] disabled:cursor-not-allowed disabled:border-[#d9c8bc] disabled:text-[#d9c8bc] disabled:hover:bg-transparent"
            >
              <ChevronLeft className="size-3.5" />
            </button>
            <ol className="flex items-center gap-1">
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => goPage(n)}
                    aria-label={t.page(n)}
                    aria-current={n === current ? "page" : undefined}
                    className={`font-nav grid h-9 min-w-9 place-items-center rounded-full px-2 text-[18px] font-medium leading-[1.3] transition-colors md:text-[20px] ${
                      n === current ? "text-black" : "text-muted hover:text-black"
                    }`}
                  >
                    {n}
                  </button>
                </li>
              ))}
            </ol>
            <button
              type="button"
              onClick={() => goPage(current + 1)}
              disabled={current === pages}
              aria-label={t.next}
              className="grid size-9 place-items-center rounded-full border border-[#8c6047] text-[#8c6047] transition-colors hover:bg-[#f3e6dd] disabled:cursor-not-allowed disabled:border-[#d9c8bc] disabled:text-[#d9c8bc] disabled:hover:bg-transparent"
            >
              <ChevronRight className="size-3.5" />
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}

function ArticleRow({
  a,
  t,
  zh,
  fmt,
}: {
  a: Article;
  t: ReturnType<typeof newsCopy>;
  zh: boolean;
  fmt: (iso: string) => string;
}) {
  const title = zh ? a.title.zh : a.title.en;
  const summary = zh ? a.summary.zh : a.summary.en;
  const source = zh ? a.source.zh : a.source.en;
  const official = a.kind === "official";
  const note = a.verification === "outlet-unconfirmed" ? t.outletUnconfirmed : a.verification === "url-unconfirmed" ? t.urlUnconfirmed : null;
  const linkProps = { href: a.url, target: "_blank", rel: "noopener noreferrer" } as const;
  const sr = <span className="sr-only"> {t.newTab}</span>;

  return (
    <li className="group border-b border-[#e3d2c7]">
      <article className="flex items-start gap-4 py-7 sm:items-center sm:gap-8 md:py-9 lg:gap-[60px] lg:px-[38px]">
        <a {...linkProps} tabIndex={-1} aria-hidden className="relative mt-1 block aspect-[192/124] w-[104px] shrink-0 overflow-hidden rounded-[8px] bg-[#efe4dc] sm:mt-0 sm:w-[160px] md:w-[192px]">
          <Image
            src={a.image}
            alt=""
            fill
            sizes="(min-width: 768px) 192px, (min-width: 640px) 160px, 104px"
            className="object-cover transition-transform duration-500 ease-[var(--ease-premium)] [@media(hover:hover)]:group-hover:scale-[1.04]"
          />
        </a>
        <div className="min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px] font-medium tracking-[0.02em] text-[#8c6047]">
            <span>{t.categories[a.category]}</span>
            <span aria-hidden className="text-[#d0b9aa]">·</span>
            <span className={official ? "rounded-full bg-[#eadfd7] px-2 py-0.5 text-button-dark" : "text-text-2"}>{official ? t.official : t.press}</span>
          </p>
          <h2 className="mt-1.5 text-[18px] font-normal leading-[1.3] text-[#666666] [text-wrap:pretty] md:text-[22px] lg:text-[24px]">
            <a {...linkProps} className="transition-colors duration-200 [@media(hover:hover)]:group-hover:text-[#8c6047] focus-visible:underline">
              <KeepHyphenated text={title} />
              {sr}
            </a>
          </h2>
          <p className="mt-2 text-[14.5px] leading-[1.6] text-text-2 [text-wrap:pretty] md:text-[15.5px]">{summary}</p>
          <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-muted">
            <span className="font-medium text-ink-soft">{source}</span>
            <span aria-hidden>·</span>
            {a.date ? <time dateTime={a.date}>{fmt(a.date)}</time> : <span>{t.noDate}</span>}
            <span aria-hidden>·</span>
            <span title={a.originalTitle}>{official ? t.original : t.translated}</span>
            <a
              {...linkProps}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-[#c9ad9b] px-3.5 py-1 text-[13px] font-medium text-[#8c6047] transition-colors hover:border-[#8c6047] hover:bg-[#f3e6dd]"
            >
              {official ? t.readOfficial : t.read}
              <ExternalIcon />
              {sr}
            </a>
          </div>
          <p lang="ko" className="mt-2 truncate text-[12px] text-muted/90" title={a.originalTitle}>
            {a.originalTitle}
          </p>
          {note && <p className="mt-1 text-[12px] text-[#8a5a3a]">{note}</p>}
        </div>
      </article>
    </li>
  );
}

function ExternalIcon() {
  return (
    <svg
      aria-hidden
      viewBox="0 0 16 16"
      width="13"
      height="13"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="transition-transform duration-200 [@media(hover:hover)]:group-hover:-translate-y-px [@media(hover:hover)]:group-hover:translate-x-px"
    >
      <path d="M9.5 2.5h4v4M13.5 2.5 7.5 8.5M12 9.5v3.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-8a.5.5 0 0 1 .5-.5H7" />
    </svg>
  );
}
