import { asset } from "@/lib/basePath";
import type { Lang } from "@/i18n";

/**
 * RUBA News — Figma "News" (3872:47354 / frame 3872:47355).
 *
 * Every entry below links to a real, published page that was opened and checked on 2026-11-30.
 * Titles in `original` are the publisher's own headline (all sources are Korean-language).
 * English / Traditional Chinese titles and the summaries are our own short translations and
 * paraphrases — never copied article text. Nothing here is presented as foreign press coverage.
 *
 * `kind` separates outside press from RUBA/ASEN's own channel and from investor content:
 *   press    — an independent news outlet
 *   investor — an investor's own publication (Kakao Ventures blog)
 *   official — RUBA / ASEN's own News board (beautybyasen.com)
 *
 * `check` records how the entry was verified (see README → News sources):
 *   verified        — page opened; headline, outlet and date confirmed
 *   search-index    — the publisher blocks automated reading; headline, URL and date confirmed
 *                     from the publisher's own listing / search index
 *   date-unpublished — official post; the board does not show a publication date
 */

export type NewsCategory = "brand" | "insight" | "science";
export type NewsKind = "press" | "investor" | "official";
type Localized = { en: string; zh: string };

export type NewsArticle = {
  id: string;
  category: NewsCategory;
  kind: NewsKind;
  source: Localized;
  /** ISO date (KST) — null when the publisher shows none */
  date: string | null;
  url: string;
  originalLanguage: "ko";
  /** Markets the story concerns. "kr" = Korean domestic news, relevant to every market. */
  markets: ("kr" | "us" | "tw" | "sg")[];
  original: string;
  title: Localized;
  summary: Localized;
  /** Extra search terms (product / technology names, Korean & Chinese proper nouns) */
  keywords: string[];
  image: string;
  imageAlt: string;
  check: "verified" | "search-index" | "date-unpublished";
};

const n = (file: string) => asset(`/images/news/${file}`);

export const newsArticles: NewsArticle[] = [
  {
    id: "bloter-2026-10-28",
    category: "brand",
    kind: "press",
    source: { en: "Bloter", zh: "Bloter" },
    date: "2026-10-28",
    url: "https://www.bloter.net/news/articleView.html?idxno=676929",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "에이슨, 패치형 미세전류 기기 ‘RUBA’ 러닝 행사서 선보인다",
    title: {
      en: "ASEN to Showcase Patch-Type Microcurrent Device RUBA at a Seoul Running Event",
      zh: "ASEN 將於首爾路跑活動展示貼片式微電流美容儀 RUBA",
    },
    summary: {
      en: "RUBA joins the ‘Dear Seoul’ running community event, where participants can try the wearable patch after an approximately 5 km run.",
      zh: "RUBA 參與首爾路跑社群活動「Dear Seoul」，參加者完成約 5 公里路跑後，可現場試戴這款穿戴式貼片美容儀。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "Dear Seoul", "running", "event", "路跑", "活動"],
    image: asset("/images/pdp/intro-device.png"),
    imageAlt: "RUBA microcurrent module and patch",
    check: "verified",
  },
  {
    id: "venturesquare-2026-10-15",
    category: "brand",
    kind: "press",
    source: { en: "VentureSquare", zh: "VentureSquare" },
    date: "2026-10-15",
    url: "https://www.venturesquare.net/1120062/",
    originalLanguage: "ko",
    markets: ["kr", "us"],
    original: "에이슨, 미세전류 뷰티 디바이스 ‘루바’ 첫 팝업 완판…백화점 유통 확대 추진",
    title: {
      en: "ASEN’s RUBA Microcurrent Beauty Device Sells Out at First Pop-up, Eyes Department Store Expansion",
      zh: "ASEN 微電流美容儀 RUBA 首場快閃店完售，推動百貨通路拓展",
    },
    summary: {
      en: "The on-site stock prepared for RUBA’s three-day pop-up at The Hyundai Seoul sold out. ASEN plans wider premium retail in Korea and a phased entry into the US and Japan.",
      zh: "RUBA 於 The Hyundai Seoul 舉辦的三天快閃店，現場備貨全數售罄。ASEN 計畫擴大韓國高端通路，並分階段進軍美國與日本市場。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "pop-up", "sold out", "The Hyundai Seoul", "더현대", "department store", "快閃店", "完售", "百貨"],
    image: n("n1.png"),
    imageAlt: "RUBA pop-up store counter at The Hyundai Seoul",
    check: "verified",
  },
  {
    id: "bosa-2026-10-06",
    category: "brand",
    kind: "press",
    source: { en: "The Medical News (Ilgan Bosa)", zh: "醫學新聞（日刊保社）" },
    date: "2026-10-06",
    url: "https://www.bosa.co.kr/news/articleView.html?idxno=3013376",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "에이슨, 뷰티 디바이스 ‘루바’ 팝업 스토어 오픈",
    title: {
      en: "ASEN Opens First Pop-up Store for RUBA Beauty Device",
      zh: "ASEN 為美容儀 RUBA 開設首家快閃店",
    },
    summary: {
      en: "RUBA’s first official offline event let visitors see the reusable mini module, the single-use conductive patch and how the patch is applied without gel.",
      zh: "RUBA 首次官方實體活動，讓訪客親眼看見可重複使用的迷你模組、一次性導電貼片，以及免凝膠的貼附方式。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "pop-up", "patch", "conductive", "快閃店", "導電貼片"],
    image: n("n2.png"),
    imageAlt: "RUBA modules and charging case",
    check: "verified",
  },
  {
    id: "mt-2026-10-06",
    category: "brand",
    kind: "press",
    source: { en: "Money Today", zh: "Money Today（今日財經）" },
    date: "2026-10-06",
    url: "https://www.mt.co.kr/future/2026/10/06/2026100610034594685",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "에이슨, 미세전류 뷰티 디바이스 '루바' 더현대 서울서 선보인다",
    title: {
      en: "ASEN Unveils RUBA Microcurrent Beauty Device at The Hyundai Seoul",
      zh: "ASEN 於 The Hyundai Seoul 亮相微電流美容儀 RUBA",
    },
    summary: {
      en: "Ahead of the 9–11 October pop-up, the report outlines RUBA’s hands-free design and ASEN’s plan to grow offline sales after an online-first launch in April.",
      zh: "報導在 10 月 9–11 日快閃店前，介紹 RUBA 的免手持設計，以及 ASEN 在 4 月以線上首發後拓展實體銷售的計畫。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "The Hyundai Seoul", "더현대", "hands-free", "免手持"],
    image: n("n3.png"),
    imageAlt: "RUBA charging case, modules and patch",
    check: "verified",
  },
  {
    id: "venturesquare-2026-10-06",
    category: "brand",
    kind: "press",
    source: { en: "VentureSquare", zh: "VentureSquare" },
    date: "2026-10-06",
    url: "https://www.venturesquare.net/1118131/",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "에이슨, 붙이고 일상생활하는 미세전류 뷰티기기 ‘루바’…더현대 서울서 첫 팝업",
    title: {
      en: "Wear It and Carry On: ASEN Brings RUBA to Its First Pop-up at The Hyundai Seoul",
      zh: "貼上就能照常生活：ASEN 於 The Hyundai Seoul 舉辦 RUBA 首場快閃店",
    },
    summary: {
      en: "The article explains how RUBA pairs a reusable micro module with a printed, bio-material conductive patch so users can keep both hands free during care.",
      zh: "文章說明 RUBA 如何結合可重複使用的微型模組與以生醫新材料印刷製成的導電貼片，讓使用者保養時雙手不受限。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "pop-up", "bio-material", "printing", "wearable", "生醫材料", "穿戴"],
    image: asset("/images/home/hero-popup.png"),
    imageAlt: "RUBA pop-up store",
    check: "verified",
  },
  {
    id: "ditoday-2026-08-18",
    category: "brand",
    kind: "press",
    source: { en: "Digital Insight", zh: "Digital Insight" },
    date: "2026-08-18",
    url: "https://ditoday.com/에이슨-ict-award-korea-2026서-grand-prize-부문-대상-등-3관왕/",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "에이슨, ICT AWARD KOREA 2026서 ‘GRAND PRIZE 부문 대상’ 등 3관왕",
    title: {
      en: "ASEN Wins Three Awards, Including the Grand Prize, at ICT AWARD KOREA 2026",
      zh: "ASEN 於 ICT AWARD KOREA 2026 榮獲大獎等三項殊榮",
    },
    summary: {
      en: "ASEN received three honours at ICT AWARD KOREA 2026, including a Grand Prize category award, for its RUBA digital work.",
      zh: "ASEN 以 RUBA 數位專案在 ICT AWARD KOREA 2026 獲得包含 Grand Prize 部門大獎在內的三項獎項。",
    },
    keywords: ["ASEN", "에이슨", "RUBA", "루바", "ICT AWARD KOREA", "award", "grand prize", "得獎", "大獎"],
    image: n("n6.png"),
    imageAlt: "RUBA campaign visual",
    check: "search-index",
  },
  {
    id: "nate-2026-08-16",
    category: "science",
    kind: "press",
    source: { en: "Nate News", zh: "Nate 新聞" },
    date: "2026-08-16",
    url: "https://news.nate.com/view/20260816n07999",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "얼굴에 붙이면 끝…미세전류가 피부 관리",
    title: {
      en: "Apply It to Your Face — Microcurrent Skincare Made Simple",
      zh: "貼上臉就完成：微電流讓保養更簡單",
    },
    summary: {
      en: "A profile of ASEN’s founders and its ultra-thin, highly stretchable conductive polymer patch, which delivers microcurrent without wet gel; medical wound-care patches are the longer-term goal.",
      zh: "介紹 ASEN 創辦人與其超薄高延展導電高分子貼片——不需濕凝膠即可傳遞微電流；長期目標是醫療用慢性傷口照護貼片。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "conductive polymer", "patch", "gel-free", "wound care", "導電高分子", "免凝膠", "傷口"],
    image: n("n9.png"),
    imageAlt: "ASEN founders with the RUBA device",
    check: "verified",
  },
  {
    id: "etnews-2026-06-02",
    category: "science",
    kind: "press",
    source: { en: "Electronic Times", zh: "電子新聞" },
    date: "2026-06-02",
    url: "https://www.etnews.com/20260602000156",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "[人사이트]박세정 에이슨 대표 “미세전류 패치 기술로 피부 관리부터 창상 치료까지”",
    title: {
      en: "From Skincare to Wound Healing: The Potential of Microcurrent Patch Technology",
      zh: "從肌膚保養到傷口癒合：微電流貼片技術的潛力",
    },
    summary: {
      en: "CEO Park Se-jeong describes ASEN’s conductive thin-film technology, its pressure-ulcer sensor and wound-healing electroceutical work, and how RUBA grew out of that research.",
      zh: "ASEN 執行長朴世貞介紹導電薄膜技術、褥瘡感測器與傷口癒合電子藥研究，以及 RUBA 如何由此誕生。",
    },
    keywords: ["ASEN", "에이슨", "RUBA", "루바", "Park Se-jeong", "박세정", "electroceutical", "wound", "pressure ulcer", "PATISA", "電子藥", "傷口", "褥瘡"],
    image: n("n8.png"),
    imageAlt: "ASEN CEO Park Se-jeong",
    check: "verified",
  },
  {
    id: "etnews-2026-05-12",
    category: "brand",
    kind: "press",
    source: { en: "Electronic Times", zh: "電子新聞" },
    date: "2026-05-12",
    url: "https://www.etnews.com/20260512000499",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "에이슨, 붙이는 미세전류 피부 미용기기 '루바' 출시",
    title: {
      en: "ASEN Launches RUBA, a Stick-On Microcurrent Skincare Device",
      zh: "ASEN 推出貼附式微電流美容儀 RUBA",
    },
    summary: {
      en: "RUBA launches with a conductive patch first developed for chronic-wound electroceutical research, designed to spread microcurrent evenly across the skin.",
      zh: "RUBA 正式上市，所用導電貼片源自慢性傷口電子藥研究，可將微電流均勻傳遞至肌膚。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "launch", "출시", "conductive patch", "上市", "導電貼片"],
    image: asset("/images/support/start-b.png"),
    imageAlt: "RUBA device, patches and cradle on a vanity",
    check: "verified",
  },
  {
    id: "kakaoventures-2026-02-26",
    category: "insight",
    kind: "investor",
    source: { en: "Kakao Ventures (investor blog)", zh: "Kakao Ventures（投資方部落格）" },
    date: "2026-02-26",
    url: "https://www.kakao.vc/blog/wearable-bio-materials",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "전자약이 바꾸는 의료의 방식, 웨어러블 바이오 신소재로 시장을 흔드는 ‘에이슨’",
    title: {
      en: "How Electronic Patches Are Transforming Healthcare: ASEN Disrupts the Market with Bio-New Materials",
      zh: "電子貼片如何改變醫療：ASEN 以穿戴式生醫新材料撼動市場",
    },
    summary: {
      en: "An interview with ASEN’s founders on LOXSA, the PATISA pressure-ulcer sensor and a transparent conductive patch for chronic wounds that is also being adapted for home beauty care.",
      zh: "專訪 ASEN 創辦人，談 LOXSA、PATISA 褥瘡感測器，以及同時應用於居家美容的慢性傷口用透明導電貼片。",
    },
    keywords: ["ASEN", "에이슨", "LOXSA", "록사", "PATISA", "electroceutical", "bio-material", "Kakao Ventures", "電子藥", "生醫材料"],
    image: n("n7.png"),
    imageAlt: "ASEN founders in conversation",
    check: "verified",
  },
  {
    id: "biotimes-2023-12-21",
    category: "science",
    kind: "press",
    source: { en: "BioTimes", zh: "BioTimes" },
    date: "2023-12-21",
    url: "https://www.biotimes.co.kr/news/articleView.html?idxno=13228",
    originalLanguage: "ko",
    markets: ["kr", "us"],
    original: "2024 연초부터 AI·헬스케어 ‘불꽃경쟁’… CES 2024서 미래기술 선보일 기업은?",
    title: {
      en: "AI and Healthcare Compete at CES 2024 — Which Companies Will Show Future Tech?",
      zh: "AI 與醫療健康激烈競爭——哪些企業將在 CES 2024 展示未來技術？",
    },
    summary: {
      en: "A CES 2024 preview listing ASEN among Korean exhibitors; its wearable LOXSA oxygen sensor shortens tissue-oxygen measurement from about 20 minutes to under 10 seconds.",
      zh: "CES 2024 前瞻報導將 ASEN 列為韓國參展企業之一；其穿戴式 LOXSA 氧氣感測器將組織氧氣量測時間由約 20 分鐘縮短至 10 秒內。",
    },
    keywords: ["ASEN", "에이슨", "LOXSA", "록사", "CES 2024", "oxygen sensor", "Las Vegas", "氧氣感測器", "CES"],
    image: n("n10.png"),
    imageAlt: "LOXSA wearable oxygen sensor on a foot",
    check: "verified",
  },
  {
    id: "official-quit-in-three-months",
    category: "insight",
    kind: "official",
    source: { en: "RUBA official", zh: "RUBA 官方" },
    date: null,
    url: "https://beautybyasen.com/board/gallery/list.html?board_no=8",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "60%가 3개월 안에 그만둡니다 — 뷰티 디바이스가 서랍으로 들어가는 이유",
    title: {
      en: "60% Quit Within Three Months — Why Beauty Devices End Up Forgotten",
      zh: "60% 在三個月內放棄——為什麼美容儀最後都被收進抽屜",
    },
    summary: {
      en: "A RUBA column on why many home beauty devices fall out of use, and why a hands-free, wear-and-go routine is easier to keep.",
      zh: "RUBA 專欄，探討許多居家美容儀為何遭到閒置，以及免手持、貼上即走的保養方式為何更容易持續。",
    },
    keywords: ["RUBA", "루바", "habit", "routine", "column", "習慣", "專欄"],
    image: n("n4.png"),
    imageAlt: "Woman wearing RUBA patches while driving",
    check: "date-unpublished",
  },
  {
    id: "official-three-ways-microcurrent",
    category: "insight",
    kind: "official",
    source: { en: "RUBA official", zh: "RUBA 官方" },
    date: null,
    url: "https://beautybyasen.com/board/gallery/list.html?board_no=8",
    originalLanguage: "ko",
    markets: ["kr"],
    original: "미세전류가 세포에서 바꾸는 세 가지",
    title: {
      en: "Three Ways Microcurrent Affects Skin Cells",
      zh: "微電流改變肌膚細胞的三種方式",
    },
    summary: {
      en: "A RUBA explainer on what microcurrent does at the cellular level in the skin.",
      zh: "RUBA 科普文章，說明微電流在肌膚細胞層面帶來的作用。",
    },
    keywords: ["RUBA", "루바", "microcurrent", "미세전류", "cell", "skin", "微電流", "細胞"],
    image: n("n5.png"),
    imageAlt: "Cross-section illustration of skin layers under a RUBA patch",
    check: "date-unpublished",
  },
];

/** Figma 3872:47379 — category chips, in design order. */
export const newsCategories: { key: "all" | NewsCategory; en: string; zh: string }[] = [
  { key: "all", en: "All", zh: "全部" },
  { key: "brand", en: "Brand news", zh: "品牌消息" },
  { key: "insight", en: "Insight", zh: "觀點" },
  { key: "science", en: "Science&Research", zh: "科學與研究" },
];

/**
 * Interface copy, kept per market here so the shared dictionaries are untouched.
 * Singapore: light Singlish only in the hero line and the friendly empty state;
 * article titles, summaries and facts stay in standard English.
 */
const ui = {
  "en-US": {
    title: "RUBA News",
    description: "Discover the latest stories, innovations, and media coverage shaping RUBA’s journey.",
    heroAlt: "RUBA patch module examined under a magnifier among laboratory glassware",
    searchLabel: "Search news",
    searchPlaceholder: "Search news by keyword",
    search: "SEARCH",
    clear: "Clear search",
    categories: "News categories",
    readArticle: "Read article",
    opensNewTab: "opens the original article in a new tab",
    koreanOriginal: "Original article in Korean",
    official: "RUBA official",
    investor: "Investor publication",
    results: "{n} articles",
    resultsFor: "{n} results for “{q}”",
    emptyTitle: "No articles found",
    emptyText: "Try a different keyword or category.",
    reset: "Show all news",
    pagination: "News pages",
    previous: "Previous page",
    next: "Next page",
    page: "Page {n}",
  },
  "en-SG": {
    title: "RUBA News",
    description: "Catch the latest stories, innovations and media coverage on RUBA’s journey — all in one place, lah.",
    heroAlt: "RUBA patch module examined under a magnifier among laboratory glassware",
    searchLabel: "Search news",
    searchPlaceholder: "Search news by keyword",
    search: "SEARCH",
    clear: "Clear search",
    categories: "News categories",
    readArticle: "Read article",
    opensNewTab: "opens the original article in a new tab",
    koreanOriginal: "Original article in Korean",
    official: "RUBA official",
    investor: "Investor publication",
    results: "{n} articles",
    resultsFor: "{n} results for “{q}”",
    emptyTitle: "No articles found leh",
    emptyText: "Try another keyword or category.",
    reset: "Show all news",
    pagination: "News pages",
    previous: "Previous page",
    next: "Next page",
    page: "Page {n}",
  },
  "zh-TW": {
    title: "RUBA 最新消息",
    description: "探索形塑 RUBA 旅程的最新故事、創新與媒體報導。",
    heroAlt: "實驗器材之間，以放大鏡檢視的 RUBA 貼片模組",
    searchLabel: "搜尋消息",
    searchPlaceholder: "以關鍵字搜尋消息",
    search: "搜尋",
    clear: "清除搜尋",
    categories: "消息分類",
    readArticle: "閱讀原文",
    opensNewTab: "於新分頁開啟原文",
    koreanOriginal: "譯自韓文・原文為韓文",
    official: "RUBA 官方",
    investor: "投資方刊物",
    results: "共 {n} 篇",
    resultsFor: "「{q}」共 {n} 筆結果",
    emptyTitle: "找不到相關文章",
    emptyText: "請試試其他關鍵字或分類。",
    reset: "顯示全部消息",
    pagination: "消息分頁",
    previous: "上一頁",
    next: "下一頁",
    page: "第 {n} 頁",
  },
} satisfies Record<Lang, Record<string, string>>;

export type NewsUi = (typeof ui)["en-US"];
export const newsUi = (lang: Lang): NewsUi => ui[lang];

export const newsHero = asset("/images/news/hero.png");
export const NEWS_PAGE_SIZE = 10;

/** Newest first; undated official posts go last (in board order). */
export const sortedNews = [...newsArticles].sort((a, b) => {
  if (a.date && b.date) return b.date.localeCompare(a.date);
  if (a.date) return -1;
  if (b.date) return 1;
  return 0;
});

/** Case- and width-insensitive (NFKC) text used for search. Covers every language version. */
export function searchText(a: NewsArticle) {
  return [a.original, a.title.en, a.title.zh, a.summary.en, a.summary.zh, a.source.en, a.source.zh, ...a.keywords]
    .join(" \u0000 ")
    .normalize("NFKC")
    .toLowerCase();
}
