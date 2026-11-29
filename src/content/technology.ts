import { asset } from "@/lib/basePath";
/**
 * Technology page copy — verbatim from Figma "Technology -완료" (3872:46233 / 46378 / 46523;
 * the three frames are the DEVICE / PATCH / CONTACT states of the Product Structure explorer).
 *
 * Several visuals are VIDEO fills in Figma (structure explorer, microcurrent, skin layers).
 * Video files cannot be exported through the Figma API. The structure explorer and the
 * microcurrent toggle are fully wired for video; each `video.src` stays empty until the
 * original MP4 is supplied, and the components fall back to the poster images meanwhile.
 */
export const technology = {
  hero: {
    title: "Seamless Technology",
    text: ["IONE’s materials engineering meets microcurrent technology,", "in a skin-adhering patch for hands-free care."],
    image: asset("/images/technology/hero.png"),
  },
  anchors: [
    { label: "Product Structure", href: "#structure" },
    { label: "Microcurrent Technology", href: "#microcurrent" },
    { label: "How It Works on Skin", href: "#skin" },
  ],
  structure: {
    title: "Product Structure",
    subtitle: "Discover the technology behind RUBA, one layer at a time",
    hint: "SCROLL OR CLICK TO EXPLORE ↕︎",
    reset: "Reset",
    /** Buttons, in the Figma order (DEVICE / PATCH / CONTACT of RUBA). */
    tabs: [
      { key: "device", label: "DEVICE" },
      { key: "patch", label: "PATCH" },
      { key: "contact", label: "CONTACT of RUBA" },
    ],
    /** Copy per component — verbatim from Figma, with the designed desktop line breaks. */
    copy: {
      device: {
        title: "Compact Design, Smart Technology",
        paragraphs: [
          ["RUBA’s compact device features integrated", "microcurrent technology in a lightweight form."],
          ["Its wireless, rechargeable design enables", "convenient and effortless daily care."],
        ],
      },
      patch: {
        title: "Designed to Stay Close",
        paragraphs: [
          ["RUBA’s skin-adhering patch is designed", "to fit comfortably against the skin."],
          ["Its wearable design enables hands-free care", "that fits naturally into your daily routine."],
        ],
      },
      contact: {
        title: "Precision in Every Connection",
        paragraphs: [
          ["RUBA’s contact points are designed to ensure", "a secure connection between the device and patch."],
          ["The integrated contact system supports", "microcurrent delivery and convenient charging."],
        ],
      },
    },
    /**
     * Exploration stages, in video order. Stage 00 is the fully assembled product on the first
     * video frame and shows the Figma default frame (3872:46233: DEVICE copy, DEVICE button active).
     * `time` = the video timestamp (seconds) the timeline pauses at for that stage.
     */
    stages: [
      { key: "default", tab: "device", copy: "device", time: null as number | null, poster: asset("/images/technology/structure-device-poster.png") },
      { key: "patch", tab: "patch", copy: "patch", time: null as number | null, poster: asset("/images/technology/structure-patch-poster.png") },
      { key: "device", tab: "device", copy: "device", time: null as number | null, poster: asset("/images/technology/structure-device-poster.png") },
      { key: "contact", tab: "contact", copy: "contact", time: null as number | null, poster: asset("/images/technology/structure-contact-poster.png") },
    ],
    /**
     * ORIGINAL RUBA product-disassembly video (Figma layer "RUBA_Device Video03 1", 3872:46239).
     * MISSING: not in the repository and not exportable through the Figma API (video fill).
     * To enable scroll scrubbing: run `node scripts/prepare-structure-video.mjs <original.mp4>`,
     * which writes public/videos/ruba-structure.mp4 + poster and prints the four stage
     * timestamps; then set `src`, `poster` and each stage `time` above.
     * Until then the section keeps its current poster-image behaviour (same controls).
     */
    video: {
      src: "",
      poster: "",
    },
  },
  microcurrent: {
    title: "Microcurrent Technology",
    subtitle: "Small Current, Continuous Care.",
    text: "RUBA delivers gentle microcurrents through a skin-adhering patch, offering approximately 20 minutes of hands-free skincare.",
    features: [
      { title: "Low Stimulation", sub: "Gentle on Skin" },
      { title: "Hands-Free", sub: "20-Minute Care" },
      { title: "Daily Routine", sub: "Consistent Care" },
    ],
    image: asset("/images/technology/microcurrent-devices.png"),
    /**
     * ORIGINAL RUBA microcurrent activation video (Figma layer "hf_20261129_141523_7dbe…", 3872:46236).
     * MISSING: not in the repository and not exportable through the Figma API (video fill).
     * Add it as public/videos/ruba-microcurrent.mp4 and set
     * `src: asset("/videos/ruba-microcurrent.mp4")`. Until then the existing image + flow rings are used.
     */
    video: {
      src: "",
    },
    toggle: { title: "Activate RUBA", hint: ["Click the device to explore", "the flow of microcurrents."], on: "ON", off: "OFF" },
  },
  skin: {
    title: "How It Works on Skin",
    subtitle: "Technology, Delivered to Your Skin",
    text: "When the RUBA patch is applied to the skin, microcurrents generated by the device are delivered through the patch. Human clinical testing showed improvements in skin hydration, texture, and elasticity after using RUBA.",
    image: asset("/images/technology/skin-layers.png"),
    /**
     * ORIGINAL skin cross-section microcurrent video (Figma "hf_20261129_143532_01ca6a87…", 3872:46370).
     * MISSING: not in the repository and not exportable through the Figma API (video fill).
     * Add it as public/videos/ruba-skin.mp4 and set `src: asset("/videos/ruba-skin.mp4")`.
     * Until then the existing skin-layers image is shown.
     */
    video: {
      src: "",
    },
    steps: [
      { n: "01", title: "Skin Contact", text: "The skin-adhering patch maintains stable contact with the skin.", image: asset("/images/technology/step-contact.png") },
      { n: "02", title: "Microcurrent Delivery", text: "Gentle microcurrents are delivered through the patch to the skin.", image: asset("/images/technology/step-delivery.png") },
      { n: "03", title: "Effortless Care", text: "Hands-free technology makes it easy to incorporate microcurrent care into your daily routine.", image: asset("/images/technology/step-care.png") },
    ],
  },
  faq: {
    title: "FAQ",
    subtitle: "Quick answers about RUBA technology",
    /** Questions are in the design; answers were not supplied (collapsed in Figma). */
    items: [
      "How long does one session take?",
      "How do the microcurrents reach my skin?",
      "Do I need to hold the device during use?",
      "Is it gentle on skin?",
      "What did clinical testing show?",
    ],
  },
  cta: {
    title: "Bring RUBA into your routine",
    text: "Effortless, hands-free microcurrent care through a skin-adhering patch.",
    button: { label: "Shop RUBA", href: "/shop" },
    image: asset("/images/technology/cta-device.png"),
  },
};
