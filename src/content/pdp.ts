import { asset } from "@/lib/basePath";
/**
 * Product detail editorial content — verbatim from Figma "RUBA / SHOP / PRODUCT DETAIL / 625px"
 * (3872:44884, 14 sections) and the "Personalize Your Care Exploration" modal
 * (3872:46189, 44636, 44680, 44727, 44774, 44821).
 *
 * CLAIMS: every figure below appears in the approved design and must be confirmed against the
 * study report before publishing (see README → Clinical & regulatory claims to verify).
 */
export const study = {
  short: "P&K Skin Research Center · 23 adults in their 20s–50s · 20 minutes twice weekly for 4 weeks",
  modal: [
    "P&K Skin Clinical Research Center",
    "23 Participants (Ages 20–50)",
    "4-Week Human Application Study",
    "20 Minutes per Session, Twice a Week",
  ],
  disclaimer:
    "RUBA is a cosmetic beauty device, not a medical device, and does not provide medical efficacy or effects. Results may vary depending on individual skin conditions and other skincare products used.",
};

/**
 * Six measured outcomes. Figma's "Easy skin conditioning" chips swap the Smile lines / Under the chin
 * values (−16.4 / −21.9) relative to the results card and the exploration modal; the majority values
 * are used here and the conflict is flagged in README.
 */
export const outcomes = [
  { key: "hydration", label: "Surface hydration", value: 42.3, sign: "+" },
  { key: "elasticity", label: "Skin elasticity", value: 12.1, sign: "+" },
  { key: "texture", label: "Skin texture", value: 18.8, sign: "+" },
  { key: "chin", label: "Under the chin", value: 16.4, sign: "−" },
  { key: "eye", label: "Eye area", value: 26.6, sign: "−" },
  { key: "smile", label: "Smile lines", value: 21.9, sign: "−" },
] as const;

export type OutcomeKey = (typeof outcomes)[number]["key"];

export const explore = {
  title: "Personalize Your Care Exploration",
  subtitle: "Select a facial area to explore RUBA’s clinical study results.",
  condition: "4 weeks of use, 2 times per week, 20 minutes per session.",
  image: asset("/images/pdp/explore-model.png"),
  tabs: [
    {
      key: "hydration" as OutcomeKey,
      tab: "Skin Hydration",
      heading: "Skin Hydration Results",
      metric: "Skin Hydration",
      conditionLead: "Clinically proven improvements in skin under the following condition:",
      voice: [
        { t: "“My skin feels " },
        { t: "noticeably more hydrated and smoother", b: true },
        { t: " after using RUBA. I love how " },
        { t: "easily it fits into my daily skincare routine.", b: true },
        { t: "”" },
      ],
    },
    {
      key: "elasticity" as OutcomeKey,
      tab: "Skin Elasticity",
      heading: "Skin Elasticity Results",
      metric: "Skin Elasticity",
      conditionLead: "Clinically proven improvements in skin under the following condition:",
      voice: [
        { t: "“My skin feels " },
        { t: "firmer and more supple", b: true },
        { t: " after using RUBA. I love how " },
        { t: "effortlessly it fits into my daily skincare routine.", b: true },
        { t: "”" },
      ],
    },
    {
      key: "texture" as OutcomeKey,
      tab: "Skin Texture",
      heading: "Skin Texture Results",
      metric: "Skin Texture",
      conditionLead: "Clinically proven improvements in skin texture under the following conditions:",
      strip: asset("/images/pdp/ba-strip-texture.png"),
      stripCaption: "The Degree of Skin Texture Improvement Through Microcurrent Flow",
    },
    {
      key: "chin" as OutcomeKey,
      tab: "Under-Chin Area",
      heading: "Under-Chin Area Results",
      metric: "Under-Chin Area",
      conditionLead: "Clinically proven improvements in skin texture under the following conditions:",
      strip: asset("/images/pdp/ba-strip-chin.png"),
      stripCaption: "Improvement in the Under-Chin Area Through Microcurrent Flow",
    },
    {
      key: "eye" as OutcomeKey,
      tab: "Eye Area",
      heading: "Eye Area Hollowness Results",
      metric: "Eye Area Hollowness",
      conditionLead: "Clinically proven improvements in skin texture under the following conditions:",
      strip: asset("/images/pdp/ba-strip-eye.png"),
      stripCaption: "Improvement in Eye Area Hollowness Through Microcurrent Flow",
    },
    {
      key: "smile" as OutcomeKey,
      tab: "Nasolabial Area",
      heading: "Nasolabial Area Results",
      metric: "Nasolabial Area",
      conditionLead: "Clinically proven improvements in skin texture under the following conditions:",
      strip: asset("/images/pdp/ba-strip-nasolabial.png"),
      stripCaption: "Improvement in the Nasolabial Area Through Microcurrent Flow",
    },
  ],
};

export type ExploreButtonTone = "light" | "dark";

export const gallery = {
  /**
   * Explore RUBA button, set per banner:
   *   `buttonTone` — judged on the banner area the button actually sits on, not the banner average:
   *     "light" (champagne/peach, brown text — Figma 4030:26153) for dark areas,
   *     "dark"  (champagne→deep brown, white text — Figma 3872:44875) for light areas.
   *   `buttonPos` — right/bottom offsets in % of the banner, taken from the Figma frame so the
   *     button scales with the banner at every width.
   * gallery-main.png: Figma 3872:44875 / 4030:26153 sit at x438–587, y382–422 of the 624×453
   * banner (right 5.93%), but the Figma banner 3872:44869 shows the Yonsei badge at x490–606,
   * y290–418, so the original spot overlaps the badge by ~36px. Minimal fix: same bottom (31px,
   * 6.84%), shifted left only until it clears the badge → x331–480 (right 144px, 22.8%).
   * Mean luminance there 0.67 → "dark".
   */
  main: {
    src: asset("/images/pdp/gallery-main.png"),
    alt: "RUBA Black Friday campaign — model wearing RUBA with the charging cradle",
    w: 624,
    h: 453,
    buttonTone: "dark" as ExploreButtonTone,
    buttonPos: { right: "22.8%", bottom: "6.84%" },
  },
  /**
   * Product introduction slides that follow the promo banner in the gallery carousel
   * (1248 × 906 masters in assets/image-masters/pdp, same 624:453 ratio as the banner).
   * Supplied by the design team as the latest Figma exports; shared by every market
   * (no localised versions exist yet).
   */
  slides: [
    { src: asset("/images/pdp/slide-1.png"), alt: "RUBA 360° Care — conductive polymer patch for seamless skin contact" },
    { src: asset("/images/pdp/slide-2.png"), alt: "Clinical results summary across six care areas" },
    { src: asset("/images/pdp/slide-3.png"), alt: "Main module and Core-Active patch" },
    { src: asset("/images/pdp/slide-4.png"), alt: "A premium anti-aging solution born from medical device technology" },
    { src: asset("/images/pdp/slide-5.png"), alt: "How microcurrent works through the skin layers" },
    { src: asset("/images/pdp/slide-6.png"), alt: "Microcurrent delivered through a patch — RUBA Aison compared with RF/EMS devices" },
  ],
  badge: "Explore RUBA",
};

export const editorial = {
  intro: {
    quote: "“Not all beauty devices are alike”",
    image: asset("/images/pdp/intro-device.png"),
    sub: ["A beauty device that combines", "technology and convenience"],
    title: ["A Truly Complete", "Beauty Device"],
  },
  curiosity: {
    title: ["Some people have never tried it,", "but those who try it come back for more."],
    image: asset("/images/pdp/device-in-hand.png"),
    lines: [
      ["An unfamiliar device.", "A higher price than expected."],
      ["‘Will it really work?’"],
      ["Many people are curious,", "and some have serious doubts."],
      ["But we can say this with", "confidence:"],
    ],
    claim: ["RUBA offers an experience unlike", "the devices you’ve tried before."],
    cta: "Curious how it works?",
  },
  technology: {
    lead: ["RUBA technology has caught the attention", "of scientists and makeup artists"],
    title: "RUBA’s Technology",
    interview: {
      image: asset("/images/pdp/interview-cto.png"),
      name: "Jinwoo Park, ASEN CTO",
      credential: "PhD, MIT · Professor of Materials Science and Engineering, Yonsei University",
      statement: ["A device designed to awaken energy", "in skin cells rather than simply pulling the skin tight"],
    },
    artist: {
      image: asset("/images/pdp/semi-makeup-artist.png"),
      pill: "Semi, makeup artist",
      quote: "“People ask how I care for my skin when I wear makeup every day.”",
      body: [
        "Smooth skin texture matters for makeup, so I use RUBA regularly.",
        "No gel, and my hands stay free.",
      ],
    },
  },
  conditioning: {
    lead: ["In the car, while drying your hair,", "or during a break"],
    title: ["Easy skin conditioning", "with RUBA"],
    footnotes: [
      "* P&K Skin Research Center · 23 adults aged 20s–50s · 4 weeks · 20 minutes twice a week",
      "* Cosmetic skincare device. Individual results may vary.",
    ],
  },
  lifestyle: { image: asset("/images/pdp/lifestyle-grid.png"), alt: "Four people wearing RUBA: driving, resting, drinking tea, listening to music" },
  clinical: {
    eyebrow: "03  |  Beyond a one-time effect",
    title: ["Cumulative results reported in a ", "clinical study"],
    image: asset("/images/pdp/clinical-model.png"),
  },
  whoFor: {
    title: "Who is RUBA for?",
    items: [
      "I want an easy-to-use beauty device.",
      "I bought a high-intensity device but rarely use it.",
      "I want an at-home routine that fits busy days.",
      "I want to address my skincare concerns.",
    ],
  },
  benefits: {
    image: asset("/images/pdp/model-cradle.png"),
    items: [
      { label: "Easy to use", image: asset("/images/pdp/benefit-easy.png") },
      { label: "Hygienic", image: asset("/images/pdp/benefit-hygienic.png") },
      { label: "Gentle", image: asset("/images/pdp/benefit-gentle.png") },
    ],
  },
  device: {
    title: ["Korea’s first wearable", "microcurrent device"],
    subtitle: "Cosmetic skincare device",
    image: asset("/images/pdp/module-patch.png"),
    parts: [
      { title: "Main Module", sub: "Main Module", bullets: ["Delivers microcurrent energy", "Easy-control terminal"] },
      { title: "Core-Active Patch", sub: "Core-Active Patch", bullets: ["Conductive patch technology", "Highly elastic, close-fitting design"] },
    ],
    band: { lead: ["Wear it and carry on", "with your day"], spec: "Ultra-light 5.8 g · Hands-free", image: asset("/images/pdp/ultralight.png") },
    footnotes: [
      "• Individual results may vary.",
      "• Product performance may differ depending on personal skin condition and usage environment.",
    ],
  },
  why: {
    title: ["Why ", "a", "wearable", " device?"],
    lead: ["Skin has more resistance than you might expect.", "How microcurrent", " is delivered matters."],
    compare: [
      { label: "Handheld stick", image: asset("/images/pdp/why-handheld.png") },
      { label: "RUBA wearable patch", image: asset("/images/pdp/why-patch.png") },
    ],
    footnotes: ["* Illustration for explanatory purposes.", "* Cosmetic skincare device. Individual results may vary."],
  },
  method: {
    title: "Precision Microcurrent Delivery",
    subtitle: "The RUBA Method",
    conventional: {
      title: ["Conventional High-Frequency", "& EMS Devices"],
      image: asset("/images/pdp/method-handheld.png"),
      points: ["Uses heat and vibration to stimulate the skin", "May cause a feeling of heat or discomfort during use", "Must be handheld for use"],
    },
    ruba: {
      title: ["RUBA", "Microcurrent Patch"],
      image: asset("/images/pdp/method-patch.png"),
      points: [
        "Delivers bioelectric microcurrent evenly, similar to your body’s own",
        "Gentle on skin with virtually no irritation",
        "Hands-free, 360° coverage",
      ],
    },
  },
  safety: {
    pill: "Technology. 5",
    title: ["Why It’s Safe for", "Daily Use ", "on Skin"],
    lead: "RUBA has completed safety verification of its skin-contact materials, biocompatibility, and irritation testing through certified product assessments.",
    certificate: asset("/images/pdp/kc-certificate.png"),
    flag: asset("/images/pdp/korea-flag.png"),
    country: "KOREA",
    status: ["KC Certification", "Completed"],
  },
  included: {
    title: "What’s Included",
    items: [
      { n: 1, label: "Main Modules × 2", image: asset("/images/pdp/inc-modules.png"), w: 225, h: 122 },
      { n: 2, label: "Charging Cradle × 1", image: asset("/images/pdp/inc-cradle.png"), w: 205, h: 154 },
      { n: 3, label: "Core-Active Patches × 10", image: asset("/images/pdp/inc-patch.png"), w: 225, h: 130 },
      { n: 4, label: "RUBA Starter Kit Sleeve", image: asset("/images/pdp/inc-starter-sleeve.png"), w: 110, h: 156 },
      { n: 5, label: "RUBA Refill Patch Sleeve", image: asset("/images/pdp/inc-refill-sleeve.png"), w: 111, h: 156 },
    ],
  },
};
