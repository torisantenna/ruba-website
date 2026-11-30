import { asset } from "@/lib/basePath";
/**
 * Technology page copy — verbatim from Figma "Technology -완료" (3872:46233 / 46378 / 46523;
 * the three frames are the DEVICE / PATCH / CONTACT states of the Product Structure explorer).
 *
 * Five visuals are VIDEO fills in Figma (3 × Product Structure, Microcurrent, Skin). The original
 * MP4s live in public/videos/technology/ (web-optimised: see scripts/prepare-technology-videos.mjs).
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
    hint: "SCROLL TO EXPLORE · CLICK TO SWITCH",
    /** Same hint on touch screens (no mouse → "tap"). */
    hintTouch: "SCROLL TO EXPLORE · TAP TO SWITCH",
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
     * The three original Product Structure videos (Figma layers, one per state):
     *  device  — "RUBA_Device Video03 1" (3872:46239): assembled → exploded → reassembled
     *  patch   — "제목 없음 - 2026년 11월 29일 23.11.55 1" in the PATCH frame (3872:46514): device lands on the patch
     *  contact — same layer name in the CONTACT frame (3872:46527): device docks into the charging cradle
     * Re-encoded at 880 × 880 (2× the 440 px slot), every frame a keyframe so scrubbing is smooth in
     * both directions, no audio. `poster` = the video's first frame. `window` = the Figma slot (px in a
     * 440 × 440 stage box) and `media` = where the video sits inside it (Figma crop).
     */
    videos: {
      device: {
        src: asset("/videos/technology/structure-device.mp4"),
        poster: asset("/videos/technology/structure-device-poster.jpg"),
        window: { w: 299, h: 437 },
        media: { w: 450, h: 450, x: -65, y: 0 },
      },
      patch: {
        src: asset("/videos/technology/structure-patch.mp4"),
        poster: asset("/videos/technology/structure-patch-poster.jpg"),
        window: { w: 440, h: 439 },
        media: { w: 440, h: 440, x: 0, y: 0 },
      },
      contact: {
        src: asset("/videos/technology/structure-contact.mp4"),
        poster: asset("/videos/technology/structure-contact-poster.jpg"),
        window: { w: 440, h: 439 },
        media: { w: 440, h: 440, x: 0, y: 0 },
      },
    },
    /**
     * Exploration stages, in order: 00 assembled → PATCH → DEVICE → CONTACT.
     * `time` = where that stage's video pauses, measured from the footage (ffmpeg freezedetect):
     *  device 0     — first frame, fully assembled (Figma default frame: DEVICE copy, DEVICE button active)
     *  patch  3.3 s — device seated on the patch (motion settles at 3.267 s)
     *  device 3.1 s — fully exploded (hold 3.067–4.100 s)
     *  contact 2.9 s — device docked in the cradle (motion settles at 2.833 s)
     */
    stages: [
      { key: "default", tab: "device", copy: "device", video: "device", time: 0 },
      { key: "patch", tab: "patch", copy: "patch", video: "patch", time: 3.3 },
      { key: "device", tab: "device", copy: "device", video: "device", time: 3.1 },
      { key: "contact", tab: "contact", copy: "contact", video: "contact", time: 2.9 },
    ],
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
     * Original microcurrent activation video (Figma "hf_20261129_141523_7dbe…", 3872:46236), 1280 × 720,
     * shown full-frame in the 991 × 557 slot. Plays from 0 when switched ON; on repeat it returns to
     * `loopFrom` (a keyframe where the current is already flowing, measured as the closest match to the
     * last frame) so the loop has no visible jump back to the unlit state.
     */
    video: {
      src: asset("/videos/technology/microcurrent.mp4"),
      poster: asset("/videos/technology/microcurrent-poster.jpg"),
      loopFrom: 4.708333,
    },
    toggle: { title: "Activate RUBA", hint: ["Click the device to explore", "the flow of microcurrents."], on: "ON", off: "OFF" },
  },
  skin: {
    title: "How It Works on Skin",
    subtitle: "Technology, Delivered to Your Skin",
    text: "When the RUBA patch is applied to the skin, microcurrents generated by the device are delivered through the patch. Human clinical testing showed improvements in skin hydration, texture, and elasticity after using RUBA.",
    image: asset("/images/technology/skin-layers.png"),
    /**
     * Original skin cross-section video (Figma "hf_20261129_143532_01ca6a87…", 3872:46370), 1280 × 720.
     * Figma crop: scaled to 1074 px wide, offset 106 px from the top, in the 379 px tall slot; edges fade
     * to the background (left 0 → 35.5 %, bottom last 17 %), recovered from the Figma render.
     * Autoplays in view; repeats from `loopFrom` (see microcurrent) for a seamless loop.
     */
    video: {
      src: asset("/videos/technology/skin.mp4"),
      poster: asset("/videos/technology/skin-poster.jpg"),
      loopFrom: 4.083333,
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
