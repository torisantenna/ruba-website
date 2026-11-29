import { asset } from "@/lib/basePath";
/** About RUBA copy — verbatim from Figma "About RUBA-완료" (3872:46668). */
export const about = {
  hero: {
    title: "RUBA Story",
    text: ["Discover the story, philosophy,", "and innovation behind RUBA."],
    cta: { label: "EXPLORE OUR STORY →", href: "#philosophy" },
    image: asset("/images/about/hero.png"),
  },
  intro: {
    image: asset("/images/about/about-pouch.png"),
    title: "About",
    lead: "Skincare shouldn’t require you to pause your day.",
    text: "RUBA was created to make skincare simpler and more effortless. With its wearable patch design and hands-free experience, RUBA brings care into your everyday routine.",
    tagline: "Your day continues. So does your care.",
  },
  values: {
    title: "Technology That Fits Your Life",
    text: "An experience that requires no complex procedures or constant manual adjustments — one that allows you to care for your skin without having to pause your daily life.",
    items: [
      { title: "EFFORTLESS", text: "An uncomplicated experience", image: asset("/images/about/value-effortless.png") },
      { title: "EVERYDAY", text: "Skincare that fits naturally into your daily life", image: asset("/images/about/value-everyday.png") },
      { title: "CONFIDENT", text: "Technology you can understand and trust", image: asset("/images/about/value-confident.png"), wide: true },
    ],
    outro: [
      "Rather than focusing on the technology itself,",
      "RUBA aims to use technology to create a more convenient and sustainable skincare experience.",
    ],
    outroLead: "To this end, RUBA develops its products and experiences around",
    outroTitle: "Three core values",
  },
  science: {
    image: asset("/images/about/science.png"),
    title: "From Science to RUBA",
    text: [
      "Built on ASEN’s expertise in material science,",
      "RUBA brings conductive technology into everyday skincare.",
      "A patch-based microcurrent beauty device designed for effortless care.",
    ],
    timeline: [
      { title: "Material science", text: ["Research in", "advanced materials"] },
      { title: "Conductive technology", text: ["Development of", "conductive materials"] },
      { title: "Wearable patch", text: ["Application in", "a skin-wearable design"] },
      { title: "RUBA", text: ["A patch-based", "microcurrent device"] },
    ],
  },
};
