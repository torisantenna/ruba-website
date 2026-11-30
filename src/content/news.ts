import type { Market } from "@/config/markets";
import { asset } from "@/lib/basePath";

/**
 * RUBA News — verified coverage of RUBA and ASEN (에이슨).
 *
 * Every entry was checked against the live source (Nov 30, 2026). Rules:
 *  - Titles, outlets, dates and URLs are copied from the source — nothing is invented.
 *  - `originalTitle` is the headline exactly as published (all sources are Korean).
 *  - `title` / `summary` are RUBA's own short translations and summaries, not the article text.
 *  - `kind: "official"` = ASEN's own column on the official RUBA site (not press coverage).
 *  - `verification` says how far the link could be confirmed; anything short of "verified" is
 *    shown to readers with a note, never as confirmed press.
 *  - Thumbnails n1–n10 are the images placed in the Figma News frame for each headline;
 *    "brand" thumbnails are RUBA's own product images (the source article image isn't licensed here).
 */
export type NewsCategory = "brand" | "insight" | "science";
export type Verification = "verified" | "official" | "outlet-unconfirmed" | "url-unconfirmed";

export type Article = {
  id: string;
  category: NewsCategory;
  kind: "press" | "official";
  /** Headline as published (Korean) */
  originalTitle: string;
  originalLanguage: "ko";
  source: { en: string; zh: string };
  /** ISO date; null when the source shows no date */
  date: string | null;
  url: string;
  verification: Verification;
  /** Markets the story mainly concerns; "global" = company / technology news */
  markets: ("kr" | "us" | "global")[];
  image: string;
  imageAlt: string;
  title: { en: string; zh: string };
  summary: { en: string; zh: string };
  keywords: string[];
};

const OFFICIAL_BOARD = "https://beautybyasen.com/board/gallery/list.html?board_no=8";

export const articles: Article[] = [
  {
    id: "popup-sellout",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, 미세전류 뷰티 디바이스 ‘루바’ 첫 팝업 완판…백화점 유통 확대 추진",
    originalLanguage: "ko",
    source: { en: "Venture Square", zh: "Venture Square" },
    date: "2026-10-15",
    url: "https://www.venturesquare.net/1120062/",
    verification: "verified",
    markets: ["kr", "us"],
    image: asset("/images/news/n1.png"),
    imageAlt: "RUBA pop-up store at The Hyundai Seoul",
    title: {
      en: "ASEN’s RUBA Microcurrent Beauty Device Sells Out at First Pop-up, Eyes Department Store Expansion",
      zh: "ASEN 微電流美容儀 RUBA 首場快閃店完售，將拓展百貨通路",
    },
    summary: {
      en: "On-site stock sold out during the three-day pop-up at The Hyundai Seoul. ASEN plans to widen premium retail in Korea and step into the US and Japan.",
      zh: "於 The Hyundai Seoul 舉辦的三天快閃活動中，現場備貨全數售罄。ASEN 計畫擴大韓國高端通路，並逐步進軍美國與日本市場。",
    },
    keywords: ["RUBA", "ASEN", "pop-up", "The Hyundai Seoul", "sold out", "department store", "US", "Japan", "快閃店", "完售", "百貨"],
  },
  {
    id: "popup-open",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, 뷰티 디바이스 ‘루바’ 팝업 스토어 오픈",
    originalLanguage: "ko",
    source: { en: "The Medical News (bosa.co.kr)", zh: "醫學新聞（bosa.co.kr）" },
    date: "2026-10-06",
    url: "https://www.bosa.co.kr/news/articleView.html?idxno=3013376",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/news/n2.png"),
    imageAlt: "RUBA device and charging case",
    title: {
      en: "ASEN Opens First Pop-up Store for RUBA Beauty Device",
      zh: "ASEN 為 RUBA 美容儀開設首家快閃店",
    },
    summary: {
      en: "RUBA’s first official offline event let visitors see the reusable module and single-use patch up close and get care advice for their routine.",
      zh: "RUBA 首次正式線下活動，訪客可近距離了解可重複使用的模組與一次性貼片，並獲得保養建議。",
    },
    keywords: ["RUBA", "ASEN", "pop-up", "patch", "module", "快閃店", "貼片"],
  },
  {
    id: "hyundai-seoul",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, 미세전류 뷰티 디바이스 '루바' 더현대 서울서 선보인다",
    originalLanguage: "ko",
    source: { en: "Money Today", zh: "Money Today" },
    date: "2026-10-06",
    url: "https://www.mt.co.kr/future/2026/10/06/2026100610034594685",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/news/n3.png"),
    imageAlt: "RUBA device on a light background",
    title: {
      en: "ASEN Unveils RUBA Microcurrent Beauty Device at The Hyundai Seoul",
      zh: "ASEN 於 The Hyundai Seoul 推出微電流美容儀 RUBA",
    },
    summary: {
      en: "The hands-free device pairs a tiny module with a single-use conductive patch printed with ASEN’s bio-material technology, so it stays put on curved skin without gel.",
      zh: "這款免手持美容儀結合超小型模組與採用 ASEN 生物新材料印刷技術的一次性導電貼片，不需凝膠也能服貼於肌膚曲線。",
    },
    keywords: ["RUBA", "ASEN", "hands-free", "conductive patch", "bio-material", "microcurrent", "免手持", "導電貼片", "微電流"],
  },
  {
    id: "column-60-percent",
    category: "insight",
    kind: "official",
    originalTitle: "60%가 3개월 안에 그만둡니다 — 뷰티 디바이스가 서랍으로 들어가는 이유",
    originalLanguage: "ko",
    source: { en: "RUBA official column", zh: "RUBA 官方專欄" },
    date: null,
    url: OFFICIAL_BOARD,
    verification: "official",
    markets: ["global"],
    image: asset("/images/news/n4.png"),
    imageAlt: "Woman relaxing while wearing a RUBA patch",
    title: {
      en: "60% Quit Within Three Months — Why Beauty Devices End Up Forgotten",
      zh: "六成用戶三個月內放棄——美容儀為何被收進抽屜",
    },
    summary: {
      en: "A RUBA column on why at-home devices are often abandoned, citing a 2023 McKinsey & Company report, and how hands-free care fits daily life.",
      zh: "RUBA 專欄探討居家美容儀常被閒置的原因，引用麥肯錫 2023 年報告，並說明免手持保養如何融入日常。",
    },
    keywords: ["RUBA", "column", "habit", "McKinsey", "beauty device", "專欄", "美容儀"],
  },
  {
    id: "column-three-ways",
    category: "science",
    kind: "official",
    originalTitle: "미세전류가 세포에서 바꾸는 세 가지",
    originalLanguage: "ko",
    source: { en: "RUBA official column", zh: "RUBA 官方專欄" },
    date: null,
    url: OFFICIAL_BOARD,
    verification: "official",
    markets: ["global"],
    image: asset("/images/news/n5.png"),
    imageAlt: "Illustration of skin layers",
    title: {
      en: "Three Ways Microcurrent Affects Skin Cells",
      zh: "微電流改變肌膚細胞的三種方式",
    },
    summary: {
      en: "A RUBA science column summarising published research on how microcurrent interacts with cells (Jonik et al., Therapeutic Advances in Chronic Disease, 2025).",
      zh: "RUBA 科學專欄，整理已發表研究中微電流與細胞的作用（Jonik 等，《Therapeutic Advances in Chronic Disease》，2025）。",
    },
    keywords: ["microcurrent", "skin cells", "research", "science", "column", "微電流", "細胞", "研究"],
  },
  {
    id: "ict-award-2026",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, ICT AWARD KOREA 2026서 ‘GRAND PRIZE 부문 대상’ 등 3관왕",
    originalLanguage: "ko",
    source: { en: "Digital Insight", zh: "Digital Insight" },
    date: "2026-08-18",
    url: "https://ditoday.com/%ec%97%90%ec%9d%b4%ec%8a%a8-ict-award-korea-2026%ec%84%9c-grand-prize-%eb%b6%80%eb%ac%b8-%eb%8c%80%ec%83%81-%eb%93%b1-3%ea%b4%80%ec%99%95/",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/news/n6.png"),
    imageAlt: "RUBA campaign visual",
    title: {
      en: "ASEN Wins Three Awards, Including the Grand Prize, at ICT AWARD KOREA 2026",
      zh: "ASEN 於 ICT AWARD KOREA 2026 榮獲 GRAND PRIZE 等三項大獎",
    },
    summary: {
      en: "ASEN took three awards at ICT AWARD KOREA 2026, including a Grand Prize, for RUBA’s digital work.",
      zh: "ASEN 憑藉 RUBA 的數位專案，在 ICT AWARD KOREA 2026 獲得包含 GRAND PRIZE 在內的三項獎項。",
    },
    keywords: ["ASEN", "RUBA", "award", "ICT AWARD KOREA", "Grand Prize", "得獎", "大獎"],
  },
  {
    id: "kakao-ventures",
    category: "science",
    kind: "press",
    originalTitle: "전자약이 바꾸는 의료의 방식, 웨어러블 바이오 신소재로 시장을 흔드는 ‘에이슨’",
    originalLanguage: "ko",
    source: { en: "Kakao Ventures blog", zh: "Kakao Ventures 部落格" },
    date: "2026-02-26",
    url: "https://www.kakao.vc/blog/wearable-bio-materials",
    verification: "verified",
    markets: ["global"],
    image: asset("/images/news/n7.png"),
    imageAlt: "ASEN founders",
    title: {
      en: "How Electronic Patches Are Transforming Healthcare: ASEN Disrupts the Market with Bio-New Materials",
      zh: "電子藥改變醫療方式：ASEN 以穿戴式生物新材料撼動市場",
    },
    summary: {
      en: "An interview with ASEN’s CEO and CTO on the LOXSA oxygen sensor, the PATISA pressure-injury sensor, wound-healing electroceutical patches and the step into home care.",
      zh: "專訪 ASEN 執行長與技術長，談 LOXSA 氧氣感測器、PATISA 壓瘡感測器、傷口癒合電子藥貼片，以及跨足居家保養。",
    },
    keywords: ["ASEN", "electroceutical", "LOXSA", "PATISA", "bio-material", "wearable", "interview", "電子藥", "生物新材料", "穿戴式"],
  },
  {
    id: "etnews-insight",
    category: "science",
    kind: "press",
    originalTitle: "[人사이트]박세정 에이슨 대표 “미세전류 패치 기술로 피부 관리부터 창상 치료까지”",
    originalLanguage: "ko",
    source: { en: "Electronic Times (etnews)", zh: "電子新聞（etnews）" },
    date: "2026-06-02",
    url: "https://www.etnews.com/20260602000156",
    verification: "verified",
    markets: ["global"],
    image: asset("/images/news/n8.png"),
    imageAlt: "ASEN CEO Park Se-jeong",
    title: {
      en: "From Skincare to Wound Healing: The Potential of Microcurrent Patch Technology",
      zh: "從肌膚保養到傷口治療：微電流貼片技術的潛力",
    },
    summary: {
      en: "ASEN’s CEO explains how RUBA grew out of electroceutical research, and outlines the company’s pressure-injury and oxygen-pressure sensors.",
      zh: "ASEN 執行長說明 RUBA 如何源自電子藥研究，並介紹公司的壓瘡感測器與氧分壓感測器。",
    },
    keywords: ["ASEN", "RUBA", "wound healing", "electroceutical", "microcurrent patch", "傷口", "電子藥", "微電流貼片"],
  },
  {
    id: "apply-to-face",
    category: "insight",
    kind: "press",
    originalTitle: "얼굴에 붙이면 끝…미세전류가 피부 관리",
    originalLanguage: "ko",
    source: { en: "Nate News (original outlet unconfirmed)", zh: "Nate 新聞（原始媒體待確認）" },
    date: "2026-08-16",
    url: "https://news.nate.com/view/20260816n07999",
    verification: "outlet-unconfirmed",
    markets: ["kr"],
    image: asset("/images/news/n9.png"),
    imageAlt: "ASEN founders with RUBA",
    title: {
      en: "Apply It to Your Face — Microcurrent Skincare Made Simple",
      zh: "貼上就完成——微電流讓保養更簡單",
    },
    summary: {
      en: "A profile of ASEN’s founding sisters and their ultra-thin, stretchable conductive patch, which lets microcurrent reach the skin without conductive gel.",
      zh: "介紹 ASEN 創辦姊妹與其超薄高延展導電高分子貼片，無需導電凝膠即可將微電流傳遞至肌膚。",
    },
    keywords: ["ASEN", "RUBA", "founders", "conductive polymer", "gel-free", "創辦人", "導電", "免凝膠"],
  },
  {
    id: "loxsa-ces-2024",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, CES 2024서 초소형 산소분압 디바이스 ‘LOXSA’ 공개한다... “환자와 의료진의 편익 증진에 이바지할 것!”",
    originalLanguage: "ko",
    source: { en: "AVING News (via Yonsei University Technology Holdings)", zh: "AVING 新聞（經延世大學技術控股轉載）" },
    date: "2023-12-22",
    url: "https://www.ysuholdings.com/en/subsidiary/subsidiary-news.do?mode=view&articleNo=774&title=%5B%EC%97%90%EC%9D%B4%EC%8A%A8%5D%EC%97%90%EC%9D%B4%EB%B9%99%EB%89%B4%EC%8A%A4/%EC%97%90%EC%9D%B4%EC%8A%A8,+CES+2024%EC%84%9C+%EC%B4%88%EC%86%8C%ED%98%95+%EC%82%B0%EC%86%8C%EB%B6%84%EC%95%95+%EB%94%94%EB%B0%94%EC%9D%B4%EC%8A%A4+%E2%80%98LOXSA%E2%80%99+%EA%B3%B5%EA%B0%9C%ED%95%9C%EB%8B%A4...+%E2%80%9C%ED%99%98%EC%9E%90%EC%99%80+%EC%9D%98%EB%A3%8C%EC%A7%84%EC%9D%98+%ED%8E%B8%EC%9D%B5+%EC%A6%9D%EC%A7%84%EC%97%90+%EC%9D%B4%EB%B0%94%EC%A7%80%ED%95%A0+%EA%B2%83!%E2%80%9D(2023.12.22.)",
    verification: "url-unconfirmed",
    markets: ["us", "global"],
    image: asset("/images/news/n10.png"),
    imageAlt: "LOXSA sensor worn on the foot",
    title: {
      en: "ASEN Unveils Ultra-Small Oxygen Device ‘LOXSA’ at CES 2024, Aiming to Improve Convenience for Patients and Healthcare Professionals",
      zh: "ASEN 於 CES 2024 發表超小型氧分壓裝置 LOXSA，致力提升病患與醫護人員的便利",
    },
    summary: {
      en: "ASEN presented LOXSA, a wearable sensor that measures tissue oxygen pressure, at CES 2024 in Las Vegas.",
      zh: "ASEN 於美國拉斯維加斯 CES 2024 發表可量測組織氧分壓的穿戴式感測器 LOXSA。",
    },
    keywords: ["ASEN", "LOXSA", "CES 2024", "oxygen", "sensor", "Las Vegas", "US", "氧分壓", "感測器"],
  },
  {
    id: "launch",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, 붙이는 미세전류 피부 미용기기 '루바' 출시",
    originalLanguage: "ko",
    source: { en: "Electronic Times (etnews)", zh: "電子新聞（etnews）" },
    date: "2026-05-12",
    url: "https://www.etnews.com/20260512000499",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/home/ruba-device.png"),
    imageAlt: "RUBA device (RUBA product image)",
    title: {
      en: "ASEN Launches RUBA, a Stick-On Microcurrent Skincare Device",
      zh: "ASEN 推出貼附式微電流美容儀 RUBA",
    },
    summary: {
      en: "RUBA applies a conductive-patch technology ASEN developed for chronic-wound electroceuticals, spreading microcurrent evenly across the skin instead of through point contacts.",
      zh: "RUBA 採用 ASEN 為慢性傷口電子藥開發的導電貼片技術，以面接觸方式將微電流均勻傳遞至肌膚。",
    },
    keywords: ["RUBA", "ASEN", "launch", "conductive patch", "electroceutical", "上市", "導電貼片"],
  },
  {
    id: "dear-seoul-subscription",
    category: "brand",
    kind: "press",
    originalTitle: "러닝 행사까지 파고든 에이슨…체험 넘어 구독으로 승부",
    originalLanguage: "ko",
    source: { en: "Bloter", zh: "Bloter" },
    date: "2026-11-11",
    url: "https://www.bloter.net/news/articleView.html?idxno=678280",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/home/kit-refill.png"),
    imageAlt: "RUBA refill patches (RUBA product image)",
    title: {
      en: "From Running Events to Subscriptions: ASEN Widens RUBA’s Reach",
      zh: "從路跑活動到訂閱：ASEN 擴大 RUBA 接觸點",
    },
    summary: {
      en: "RUBA hands-on sessions ran at the Dear Seoul running event, and ASEN opened a monthly patch subscription on its Korean online store.",
      zh: "RUBA 於 Dear Seoul 路跑活動提供體驗，ASEN 並在韓國官網推出每月貼片訂閱服務。",
    },
    keywords: ["RUBA", "ASEN", "running", "Dear Seoul", "subscription", "patch", "訂閱", "路跑", "貼片"],
  },
  {
    id: "dear-seoul-preview",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, 패치형 미세전류 기기 ‘RUBA’ 러닝 행사서 선보인다",
    originalLanguage: "ko",
    source: { en: "Bloter", zh: "Bloter" },
    date: "2026-10-28",
    url: "https://www.bloter.net/news/articleView.html?idxno=676929",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/pdp/intro-device.png"),
    imageAlt: "RUBA module and patch (RUBA product image)",
    title: {
      en: "ASEN to Showcase Patch-Type Microcurrent Device RUBA at a Seoul Running Event",
      zh: "ASEN 將於首爾路跑活動展示貼片式微電流美容儀 RUBA",
    },
    summary: {
      en: "RUBA joins the ‘Dear Seoul’ running community event, where participants can try the wearable patch after an approximately 5 km run.",
      zh: "RUBA 參與首爾路跑社群活動「Dear Seoul」，參加者完成約 5 公里路跑後，可現場試戴這款穿戴式貼片美容儀。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "Dear Seoul", "running", "event", "路跑", "活動"],
  },
  {
    id: "popup-hands-free",
    category: "brand",
    kind: "press",
    originalTitle: "에이슨, 붙이고 일상생활하는 미세전류 뷰티기기 ‘루바’…더현대 서울서 첫 팝업",
    originalLanguage: "ko",
    source: { en: "Venture Square", zh: "Venture Square" },
    date: "2026-10-06",
    url: "https://www.venturesquare.net/1118131/",
    verification: "verified",
    markets: ["kr"],
    image: asset("/images/home/hero-popup.png"),
    imageAlt: "RUBA pop-up store (RUBA image)",
    title: {
      en: "Wear It and Carry On: ASEN Brings RUBA to Its First Pop-up at The Hyundai Seoul",
      zh: "貼上就能照常生活：ASEN 於 The Hyundai Seoul 舉辦 RUBA 首場快閃店",
    },
    summary: {
      en: "The article explains how RUBA pairs a reusable micro module with a printed, bio-material conductive patch so users can keep both hands free during care.",
      zh: "文章說明 RUBA 如何結合可重複使用的微型模組與以生醫新材料印刷製成的導電貼片，讓使用者保養時雙手不受限。",
    },
    keywords: ["RUBA", "루바", "ASEN", "에이슨", "pop-up", "The Hyundai Seoul", "더현대", "bio-material", "wearable", "快閃店", "生醫材料"],
  },
];

/* ───────── UI copy (US English source · SG English · Traditional Chinese) ───────── */

const en = {
  title: "RUBA News",
  lead: "Discover the latest stories, innovations, and media coverage shaping RUBA’s journey.",
  heroAlt: "Laboratory glassware and a RUBA device under a magnifier",
  categories: { all: "All", brand: "Brand news", insight: "Insight", science: "Science&Research" } as Record<"all" | NewsCategory, string>,
  categoriesLabel: "News categories",
  searchLabel: "Search news by keyword",
  searchPh: "Search news by keyword",
  search: "SEARCH",
  clear: "Clear search",
  results: (n: number) => `${n} ${n === 1 ? "article" : "articles"}`,
  resultsFor: (n: number, q: string) => `${n} ${n === 1 ? "article" : "articles"} for “${q}”`,
  empty: "No articles match your search.",
  emptyHint: "Try another keyword or choose All.",
  showAll: "Show all news",
  read: "Read article",
  readOfficial: "Read on RUBA official site",
  newTab: "(opens in a new tab)",
  translated: "Translated from Korean",
  original: "Original article in Korean",
  official: "RUBA official column",
  press: "Media coverage",
  noDate: "Date not listed",
  outletUnconfirmed: "Original outlet not confirmed — opens the Nate News listing.",
  urlUnconfirmed: "Direct link to the original article not confirmed — opens the republished notice.",
  pagination: "News pages",
  prev: "Previous page",
  next: "Next page",
  page: (n: number) => `Page ${n}`,
  sourceNote:
    "Headlines are translated from Korean-language coverage. Summaries are written by RUBA; follow the link for the full original article.",
};

type Copy = typeof en;

const sg: Copy = {
  ...en,
  // Light, natural Singlish only in the hero lead (marketing). Article titles and summaries stay standard English.
  lead: "Catch the latest stories, innovations and media coverage on RUBA’s journey — all in one place, can!",
  sourceNote:
    "Headlines are translated from Korean-language coverage. Summaries are written by RUBA; follow the link for the full original article.",
};

const zh: Copy = {
  title: "RUBA 最新消息",
  lead: "探索塑造 RUBA 旅程的最新故事、創新與媒體報導。",
  heroAlt: "實驗室玻璃器材與放大鏡下的 RUBA 裝置",
  categories: { all: "全部", brand: "品牌消息", insight: "觀點", science: "科學與研究" },
  categoriesLabel: "消息分類",
  searchLabel: "以關鍵字搜尋消息",
  searchPh: "以關鍵字搜尋消息",
  search: "搜尋",
  clear: "清除搜尋",
  results: (n: number) => `共 ${n} 篇`,
  resultsFor: (n: number, q: string) => `「${q}」共 ${n} 篇`,
  empty: "找不到符合的文章。",
  emptyHint: "請嘗試其他關鍵字，或選擇「全部」。",
  showAll: "顯示全部消息",
  read: "閱讀原文",
  readOfficial: "前往 RUBA 官方網站閱讀",
  newTab: "（於新分頁開啟）",
  translated: "譯自韓文",
  original: "原文為韓文",
  official: "RUBA 官方專欄",
  press: "媒體報導",
  noDate: "未標示日期",
  outletUnconfirmed: "原始媒體待確認——將開啟 Nate 新聞頁面。",
  urlUnconfirmed: "原文直接連結待確認——將開啟轉載公告。",
  pagination: "消息分頁",
  prev: "上一頁",
  next: "下一頁",
  page: (n: number) => `第 ${n} 頁`,
  sourceNote: "標題譯自韓文媒體報導，摘要由 RUBA 撰寫；完整內容請點擊連結閱讀原文。",
};

export function newsCopy(market: Market): Copy {
  return market.code === "tw" ? zh : market.code === "sg" ? sg : en;
}

/** Newest first; undated official columns after dated items, in their original Figma order. */
export function sortArticles(list: Article[]) {
  return [...list].sort((a, b) => {
    if (a.date && b.date) return b.date.localeCompare(a.date);
    if (a.date) return -1;
    if (b.date) return 1;
    return 0;
  });
}

export const PAGE_SIZE = 10;
