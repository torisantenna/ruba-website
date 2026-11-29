import { asset } from "@/lib/basePath";
/**
 * Support copy — verbatim from Figma:
 *   How to use 3872:49580 (How to Apply) · 49694 (Getting Started) · 49644 (Care & Maintenance)
 *   Shipping & Returns 3872:49747 · Warranty & Service 3872:49927 · Notice 3872:50295
 * Typos in the source ("Cleanese", "Luba") are corrected/noted in README → Copy corrections.
 */
const img = (n: string) => asset(`/images/support/${n}`);

export const howToUse = {
  title: "How to Use",
  subtitle: "your RUBA Routine, Step by Step",
  /** Figma 3872:49581 — full-bleed 1440 × 584 banner behind the floating header. */
  hero: img("how-to-use-hero.png"),
  heroAlt: "Fingers attaching a RUBA module to its patch in a softly lit bathroom",
  /** Order is fixed on every tab state (Figma 3872:49586): Apply · Care & Maintenance · Getting Started. */
  tabs: [
    { key: "apply", label: "How to Apply" },
    { key: "care", label: "Care & Maintenance" },
    { key: "start", label: "Getting Started" },
  ] as const,
  apply: {
    title: "20 Minutes, Just for Your Skin",
    text: "Simply attach RUBA to your skin to begin microcurrent care—no complicated movements required.",
    steps: [
      { n: "STEP 01", title: "PREP", text: ["After cleansing, allow your serum or cream to fully absorb into your skin."], tag: "Cleanse", image: img("apply-1.png") },
      { n: "STEP 02", title: "ATTACH", text: ["Place the patch on your desired treatment area and gently press it to ensure even contact with your skin."], image: img("apply-2.png") },
      {
        n: "STEP 03",
        title: "START",
        text: [
          "Turn on your RUBA device. When the LED lights up properly, microcurrent is being delivered to your skin.",
          "Since microcurrent is a very low-level electrical current, you may not feel a strong sensation during use.",
        ],
        image: img("apply-3.png"),
      },
      {
        n: "STEP 04",
        title: "20 MINUTES",
        text: ["Continue your daily activities while wearing RUBA.", "Whether you're reading, working, or relaxing, enjoy hands-free skincare without interrupting your routine."],
        image: img("apply-4.png"),
      },
      {
        n: "STEP 05",
        title: "FINISH",
        text: ["Once your session is complete, gently remove the patch from your skin and detach the device.", "Return your device to its storage case, ready for your next routine."],
        image: img("apply-5.png"),
      },
    ],
  },
  start: {
    title: "Before your first use",
    text: "Follow these steps to prepare your skin and get the most out of RUBA",
    hero: img("start-hero.png"),
    side: [img("start-a.png"), img("start-b.png")],
    steps: [
      { title: "01. CHECK YOUR RUBA", text: "Prepare your RUBA device and patch. Make sure the device is working properly before use.", image: img("start-1.png") },
      { title: "02. PREP YOUR SKIN", text: "After cleansing, allow your usual serum or cream to fully absorb into your skin. Excess oil or overly dry skin may affect patch adhesion.", image: img("start-2.png") },
      { title: "03. CHOOSE YOUR AREA", text: "Select the area you want to care for. Check your skin condition and prepare to apply the patch securely.", image: img("start-3.png") },
      { title: "04. READY TO START", text: "Make sure the patch is securely attached to your skin before activating RUBA.", image: img("start-4.png") },
    ],
  },
  care: {
    title: ["Keep your RUBA", "in the Best Condition"],
    text: "A little care goes a long way. Follow these simple steps to maintain your device and enjoy long-lasting performance.",
    side: [img("care-hero-a.png"), img("care-hero-b.png")],
    items: [
      { title: "Clean After Use", text: "Gently wipe the device with a soft, dry cloth after each use.", image: img("care-clean.png") },
      { title: "Replace Your Patches", text: "Remove used patches after each session and use fresh patches for your next routine.", image: img("care-replace.png") },
      { title: "Keep It Charged", text: "Place the modules back in the charging cradle after use to prepare for your next session.", image: img("care-charge.png") },
      { title: "Store It Safely", text: "Store your device in a cool, dry place away from direct sunlight and high humidity.", image: img("care-store.png") },
    ],
  },
};

export const shipping = {
  title: "Shipping & Returns",
  subtitle: "Your RUBA Routine, Step by Step",
  info: {
    eyebrow: "Shipping Information",
    title: "Everything About Your Delivery",
    text: "A little care goes a long way. Follow these simple steps to maintain your device and enjoy long-lasting performance.",
    cards: [
      { title: "Shipping Area", text: "Worldwide shipping to eligible destinations.", image: img("ship-area.png") },
      { title: "Shipping Fee", text: "Shipping costs vary by country and are shown at checkout.", image: img("ship-fee.png") },
      { title: "Order Processing", text: "Orders are prepared after payment confirmation.", image: img("ship-processing.png") },
    ],
    links: [
      { title: "Shipping Area", text: "Need to change your address? Contact Support.", href: "/support/faq#contact", image: img("ship-address.png") },
      { title: "Track Your Order", text: "Check your order status in your account.", href: "/account#orders", image: img("ship-track.png") },
    ],
  },
  delivery: {
    eyebrow: "Delivery Time",
    title: "Where Is My RUBA?",
    image: img("delivery-cart.png"),
    stages: [
      { label: "Order Placed", image: img("track-placed.png") },
      { label: "Confirmed", image: img("track-confirmed.png") },
      { label: "Preparing", image: img("track-preparing.png") },
      { label: "Shipped", image: img("track-shipped.png") },
      { label: "Delivered", image: img("track-delivered.png") },
    ],
    estimatesTitle: "Estimated Delivery by Country",
    estimates: [
      { country: "United States", flag: "🇺🇸", time: "5–10 Business Days" },
      { country: "Taiwan", flag: "🇹🇼", time: "3–7 Business Days" },
      { country: "Singapore", flag: "🇸🇬", time: "3–7 Business Days" },
    ],
    note: "Delivery times are estimates and may vary depending on customs clearance, local delivery conditions, and public holidays.",
  },
  returns: {
    eyebrow: "Return & Refund Policy",
    title: "Need to Return Your Order?",
    conditionsTitle: "Return Conditions",
    conditionsText: "Returns are permitted in accordance with our policy. However, returns may be restricted in the following cases.",
    conditions: [
      "Damage caused by the customer.",
      "Significant loss of product value due to use or partial consumption.",
      "Other restrictions under the applicable country's return policy.",
    ],
    image: img("return-conditions.png"),
    processTitle: "Return Request Process",
    processText: "The return request process consists of the following 5 steps.",
    process: [
      { title: "REQUEST", text: "Submit a return request." },
      { title: "CONFIRMATION", text: "Receive request confirmation." },
      { title: "REVIEW", text: "We review your request." },
      { title: "RETURN", text: "Send the item back." },
      { title: "REFUND", text: "Receive your refund." },
    ],
  },
};

export const warranty = {
  title: "Warranty & Service",
  intro: "RUBA is made for everyday use. If something isn’t working as it should, start with a quick fix—and if that doesn’t help, we’ll take it from there.",
  hero: img("warranty-hero.png"),
  situations: [
    { title: "It’s not working as expected", text: "Try a quick fix in under a minute, then request service if you still need it.", cta: "Troubleshoot now", href: "#troubleshooting", image: img("w-not-working.png") },
    { title: "It arrived damaged or incomplete", text: "Tell us within 30 days of noticing—we’ll replace what’s wrong.", cta: "Report a problem", href: "#help", image: img("w-damaged.png") },
    { title: "I want to check my coverage", text: "See what the RUBA Warranty includes and what you’ll need.", cta: "View coverage", href: "#coverage", image: img("w-coverage.png") },
  ],
  coverage: {
    eyebrow: "RUBA Warranty",
    title: "What your warranty covers",
    text: "Your RUBA is covered against manufacturing defects. Here’s what’s included and what you’ll need if you ever make a claim.",
    facts: [
      { title: "Coverage", text: "Defects in materials and workmanship under normal use." },
      { title: "Period", text: "Starts on your delivery date. Length of coverage to be announced.", toConfirm: true },
      { title: "What you’ll need", text: "Your order number or proof of purchase, and your device’s serial number." },
    ],
    covered: [
      "A RUBA device that stops working under normal use",
      "Charging or power faults not caused by damage",
      "Items that arrive defective, including unopened patch packs",
    ],
    notCovered: [
      "Damage from drops, liquids or accidents",
      "Disassembly, modification or use that doesn’t follow the user guide",
      "Normal wear, such as cosmetic scratches",
      "Opened single-use patches",
    ],
  },
  troubleshooting: {
    eyebrow: "Product troubleshooting",
    title: "Try a quick fix first",
    text: "Most issues are solved in a minute. Choose what’s happening to see what to try.",
    /** Only the first issue has approved steps in the design; others show "steps pending". */
    issues: [
      {
        label: "I can’t feel anything",
        heading: "Feeling little or nothing is normal",
        steps: [
          "Check the LED. If it’s on, RUBA is delivering microcurrent—it’s designed to feel gentle.",
          "Make sure the whole patch is in contact with your skin. Press gently around the edges.",
          "Very oily or very dry skin can reduce contact. Let your skincare absorb fully before applying.",
        ],
      },
      { label: "The patch won’t stick", heading: "The patch won’t stick", steps: [] },
      { label: "The LED is blinking", heading: "The LED is blinking", steps: [] },
      { label: "It won’t turn on or charge", heading: "It won’t turn on or charge", steps: [] },
      { label: "My skin feels irritated", heading: "My skin feels irritated", steps: [] },
    ],
    stillTitle: "Still not working after these steps?",
  },
  process: {
    eyebrow: "Repair & replacement",
    title: "How service works",
    text: "From your request to getting RUBA back in your routine—you can follow every step in RUBA Passport.",
    steps: [
      { title: "Try a quick fix", text: "Check the troubleshooting tips above—many issues are solved right away.", image: img("svc-1.png") },
      { title: "Request service", text: "Tell us what’s happening and add a photo or video. Have your order number ready.", image: img("svc-2.png") },
      { title: "We review", text: "Our team checks your request and replies by email with next steps.", image: img("svc-3.png") },
      { title: "Repair or replace", text: "If your RUBA is covered, we repair or replace it and send shipping instructions.", image: img("svc-4.png") },
      { title: "Back to your routine", text: "Follow your request and get updates in RUBA Passport.", image: img("svc-5.png") },
    ],
  },
  passport: {
    eyebrow: "RUBA Passport",
    title: ["Register your RUBA once.", "Get faster service for life."],
    bullets: [
      "Keep your proof of purchase and serial number in one place",
      "See warranty status and follow service requests",
      "Get care reminders and member benefits",
    ],
    note: "Registration isn’t required for warranty service, but it makes claims faster.",
    image: img("warranty-passport.png"),
  },
  help: {
    title: "Still need help?",
    text: "Our team in Seoul reads every message. Include your order number and product so we can help faster.",
    phone: "+82 2-6203-2739",
    phoneHours: "Weekdays 10:00–17:00 KST · Lunch 12:00–13:00 · Closed weekends & holidays",
  },
};

export const notice = {
  title: "Notice",
  subtitle: "Discover the latest stories and updates from RUBA",
  featured: {
    tag: "EVENT",
    date: "October 9, 2026",
    title: "RUBA Pop-up in Seoul",
    text: "Experience RUBA's technology and new products at our first pop-up in Seoul",
    image: img("notice-hero.png"),
  },
  /**
   * Card copy in Figma has leftover duplicates ("RUBA Pop-up in Seoul" overlapping the other cards).
   * The visible campaign headline on each card is used; dates are as shown.
   */
  cards: [
    { tag: "EVENT", title: "RUBA Pop-up in Seoul", date: "October 9, 2026", image: img("notice-popup.png") },
    { tag: "BLACK FRIDAY", title: "Black Friday, Better Beauty", date: "NOV 30, 2026", image: img("notice-blackfriday.png") },
    { tag: "SPECIAL OFFER", title: "A Gift for Your First Ritual", text: "Sign up now and receive a RUBA coupon pack!", date: "October 9, 2026", image: img("notice-coupon.png") },
  ],
  pressTitle: "RUBA in the Press",
  /** Article URLs were not supplied in the design. */
  press: [
    { title: "ASEN Unveils RUBA, a Patch-Type Microcurrent Device, at a Running Event", url: "" },
    { title: "ASEN’s RUBA Microcurrent Beauty Device Sells Out at Its First Pop-Up", url: "" },
    { title: "ASEN to showcase its microcurrent beauty device, ‘RUBA,’ at The Hyundai Seoul", url: "" },
  ],
};
