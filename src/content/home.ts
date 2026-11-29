import { asset } from "@/lib/basePath";
/**
 * Home copy — verbatim from Figma Home frames 3872:43903 / 44085 / 44268 / 44451
 * (the four frames are the states of the three carousels).
 */
export const home = {
  hero: {
    title: "Your Day, Your Beauty",
    subtitle: "Hands-free skincare designed to move with you.",
    image: { src: asset("/images/home/hero.png"), alt: "Model with two RUBA patch devices worn on her cheek", width: 1440, height: 730 },
    deviceCard: { label: "RUBA DEVICE", image: asset("/images/home/ruba-device.png"), href: "/technology#structure" },
  },
  device: {
    eyebrow: "RUBA™ Microcurrent Beauty Device",
    title: ["No Gels. No Cables. No Bulky Devices.", "Just Apply RUBA and Let Your Skin Do the Rest."],
    lead: "Clinically tested for improvements in six key skin concerns.",
    checks: [
      ["Hydration", "Elasticity", "Skin Texture"],
      ["Eye Area Wrinkles", "Smile Lines", "Jawline Firmness"],
    ],
    cta: { label: "Discover More", href: "/technology" },
    slides: [
      { src: asset("/images/home/device-slide-1.png"), alt: "Illustration of a RUBA patch on a cross-section of skin layers" },
      { src: asset("/images/home/device-slide-2.png"), alt: "Close-up of RUBA patches worn on the cheek" },
      { src: asset("/images/home/device-slide-3.png"), alt: "RUBA main module resting on a sculptural stand" },
    ],
  },
  everyday: {
    eyebrow: "RUBA IN EVERYDAY LIFE",
    counter: ["02", "03", "04"],
    title: ["20 Minutes,", "Still My Time"],
    subtitle: "RUBA fits into your everyday life.",
    // Four slides, two cards each. Cards in slide 1 include the gradient in the source render.
    slides: [
      [
        { title: "Work", text: ["Stay focused on your work", "while RUBA takes care of your skin."], src: asset("/images/home/life-work.png"), baked: true },
        { title: "Rest", text: ["Take time to unwind", "while your skincare routine continues."], src: asset("/images/home/life-rest.png"), baked: true },
      ],
      [
        { title: "Reading", text: ["Get lost in a good book", "while your skincare routine continues."], src: asset("/images/home/life-reading.png") },
        { title: "Coffee Break", text: ["Enjoy a quiet coffee break", "while RUBA takes care of your skin."], src: asset("/images/home/life-coffee.png") },
      ],
      [
        { title: "Daily Life", text: ["Keep up with your everyday tasks", "while your skincare routine continues."], src: asset("/images/home/life-daily.png") },
        { title: "My Time", text: ["Enjoy a little time for yourself", "while RUBA takes care of your skin."], src: asset("/images/home/life-mytime.png") },
      ],
      [
        { title: "Study", text: ["Stay focused on your studies", "while RUBA takes care of your skin."], src: asset("/images/home/life-study.png") },
        { title: "Travel", text: ["Discover new places while keeping", "your skincare routine with you."], src: asset("/images/home/life-travel.png") },
      ],
    ],
  },
  kits: {
    title: "Find Your RUBA Routine",
    subtitle: "Explore our kits and find the right fit for your routine.",
    // Product cards on Home use the editorial images from frame 3872:43903.
    items: [
      { slug: "starter-kit", name: "Starter Kit", src: asset("/images/home/kit-starter.png"), alt: "Starter Kit — Your Journey Starts Here" },
      { slug: "routine-kit", name: "Routine Kit", src: asset("/images/home/kit-routine.png"), alt: "Routine Kit — Make Care a Ritual" },
      { slug: "custom-kit", name: "Custom Kit", src: asset("/images/home/kit-custom.png"), alt: "Custom Kit — Your Skin. Your Routine." },
      { slug: "refill-kit", name: "Refill Kit", src: asset("/images/home/kit-refill.png"), alt: "Refill Kit — Keep Your Ritual Going" },
    ],
  },
  results: {
    title: "Everyday routine, visible change",
    subtitle: "Four Weeks of Change. Just 20 Minutes a Day",
    cta: { label: "View Clinical Results", href: "/shop/custom-kit#clinical" },
    slides: [
      {
        eyebrow: "01 / JAWLINE CARE",
        title: "A More Defined Jawline.",
        text: ["Build a daily care routine for a firmer,", "more defined-looking jawline over time."],
        before: asset("/images/home/ba-jawline-before.png"),
        after: asset("/images/home/ba-jawline-after.png"),
        alt: "jawline profile",
      },
      {
        eyebrow: "02 / SKIN TEXTURE",
        title: "Smoother-Looking Skin.",
        text: ["Explore the visible changes", "in skin texture after consistent care."],
        before: asset("/images/home/ba-texture-before.png"),
        after: asset("/images/home/ba-texture-after.png"),
        alt: "skin texture analysis map",
      },
      {
        eyebrow: "03 / SMILE LINE CARE",
        title: "Softer-Looking Smile Lines.",
        text: ["Support skin firmness to help reduce", "the appearance of deep smile lines."],
        before: asset("/images/home/ba-smile-before.png"),
        after: asset("/images/home/ba-smile-after.png"),
        alt: "smile line analysis map",
      },
      {
        eyebrow: "04 / EYE AREA CARE",
        title: "Fuller-Looking Eye Area.",
        text: ["Gentle microcurrent helps improve", "the appearance of volume around the eyes."],
        before: asset("/images/home/ba-eye-before.png"),
        after: asset("/images/home/ba-eye-after.png"),
        alt: "eye area analysis map",
      },
    ],
  },
  stories: {
    title: ["Real Stories,", "Real Routines"],
    text: "Discover how real people make RUBA part of their everyday lives.",
    cta: { label: "Explore More stories", href: "/shop" },
    /**
     * Both cards in Figma repeat the same quote and name — they are layout placeholders,
     * not approved customer reviews. Replace with verified reviews before launch.
     */
    reviews: [
      { quote: "My skin feels firmer and more refreshed after just 2 weeks.", name: "Jessica K.", context: "4 Weeks · Cheeks", rating: 5, src: asset("/images/home/review-1.png"), approved: false },
      { quote: "My skin feels firmer and more refreshed after just 2 weeks.", name: "Jessica K.", context: "4 Weeks · Cheeks", rating: 5, src: asset("/images/home/review-2.png"), approved: false },
    ],
  },
  faq: { title: "FAQ", categories: ["Product", "Payment", "Returns", "Warranty"] as const },
};
