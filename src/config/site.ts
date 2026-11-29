/**
 * Site-wide configuration. Business values that were not supplied in the design are
 * left as explicit placeholders (see README → "Missing business data").
 */
export const site = {
  name: "RUBA",
  legalEntity: "ASEN",
  /** Shown in the Figma browser mock-up. Set NEXT_PUBLIC_SITE_URL in production. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.rubaglobal.com",
  supportHours: "Weekdays 10:00–17:00 KST",
  supportEmail: "company.asen@gmail.com",
  /** Show "sample content" labels on unapproved reviews / placeholder data. */
  showContentFlags: process.env.NEXT_PUBLIC_SHOW_CONTENT_FLAGS !== "false",
};

export type NavItem = { label: string; href: string; children?: { label: string; href: string }[] };

/** Main navigation + submenus — taken from the "Main Navbar" component variants (Figma 3650:25077). */
export const mainNav: NavItem[] = [
  { label: "Shop", href: "/shop" },
  {
    label: "About RUBA",
    href: "/about",
    children: [
      { label: "Brand Story", href: "/about" },
      { label: "News", href: "/news" },
    ],
  },
  {
    label: "Technology",
    href: "/technology",
    children: [
      { label: "Interaction", href: "/technology#structure" },
      { label: "Clinical Evidence", href: "/shop/custom-kit#clinical" },
    ],
  },
  {
    label: "Support",
    href: "/support/how-to-use",
    children: [
      { label: "Notice", href: "/support/notice" },
      { label: "How to use", href: "/support/how-to-use" },
      { label: "Warranty & Service", href: "/support/warranty" },
      { label: "Shipping & Returns", href: "/support/shipping-returns" },
      { label: "FAQ / Q&A", href: "/support/faq" },
    ],
  },
];

/** Footer columns — Figma "Site / Footer" component (3160:3998), including its prototype link targets. */
export const footerNav: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Shop",
    links: [
      { label: "All products", href: "/shop" },
      { label: "Starter Kit", href: "/shop/starter-kit" },
      { label: "Refill patches", href: "/shop?tab=refill" },
      { label: "Cart", href: "/cart" },
    ],
  },
  {
    title: "Technology",
    links: [
      { label: "Interaction RUBA", href: "/technology" },
      { label: "Product structure", href: "/technology#structure" },
      { label: "Microcurrent technology", href: "/technology#microcurrent" },
      { label: "How it works on skin", href: "/technology#skin" },
      { label: "Clinical evidence", href: "/shop/custom-kit#clinical" },
    ],
  },
  {
    title: "About RUBA",
    links: [
      { label: "RUBA story", href: "/about" },
      { label: "Philosophy", href: "/about#philosophy" },
      { label: "Technology story", href: "/about#science" },
      { label: "RUBA information", href: "/about#values" },
      { label: "News", href: "/news" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Notice", href: "/support/notice" },
      { label: "How to use", href: "/support/how-to-use" },
      { label: "Shipping & returns", href: "/support/shipping-returns" },
      { label: "Warranty & service", href: "/support/warranty" },
      { label: "FAQ", href: "/support/faq" },
      { label: "Q&A", href: "/support/faq#qna" },
    ],
  },
  {
    title: "RUBA Passport",
    links: [
      { label: "My membership", href: "/account" },
      { label: "My devices", href: "/account#devices" },
      { label: "Member benefits", href: "/account#benefits" },
      { label: "My orders", href: "/account#orders" },
    ],
  },
];
