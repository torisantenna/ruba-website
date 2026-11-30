# RUBA — Official Global Store (front end)

A Next.js 15 / React 19 / TypeScript / Tailwind CSS 4 implementation of the approved RUBA Figma designs
(file `xqOnqW8kEDtgyeEQjFy5nt`, page **“Page 33”**, the latest copy of every completed section).

> **This is a front-end prototype with a browser-only Demo Mode.** Sign-in, RUBA Passport, cart, checkout,
> payment and order creation run entirely in the browser for presentations and UX testing (guideline §10–§12).
> No real payment is captured, no card number is stored and no order leaves the page (see `src/lib/checkout.ts`).

## Demo mode (presentation flow)

| What | How it works |
|---|---|
| Markets | US (default) · Taiwan (繁體中文, NT$) · Singapore (S$). Kept while navigating; **any reload / new tab resets to US**. |
| Sign in | `/account` — **universal demo login**: any valid-format test e-mail + any made-up test password (4+ characters) opens that e-mail's own demo Passport (created on first sign-in; name derived from the e-mail, e.g. `alex.kim@…` → Alex Kim). No sign-up or verification. Google / Apple / LINE are demo buttons (no OAuth): they use the typed e-mail, or a shared `google.demo@ruba.example`-style profile. Reference account with baseline history: `marineridge@gmail.com` → TINO. Passwords are never stored, sent or logged. |
| Passport | `/account#membership`, `#devices`, `#orders`, `#benefits` (footer links deep-link to each tab). |
| Promo codes | `RUBA10` (10 % off, everyone) · `PLUS10` (Passport member coupon, single use). Plus members also get 5 % member price + free standard shipping. |
| Test cards | Any 13–19 digit number succeeds (e.g. `4242 4242 4242 4242`); `4000 0000 0000 0002` simulates a decline. Wallets (PayPal, Apple Pay, LINE Pay, JKOPAY, PayNow, GrabPay) confirm instantly. |
| Orders | Checkout → `/order-complete?no=…` → `/order-details?no=…` → appears in Passport › My Orders; kits with a device can be registered in My Devices. |
| Per-user data | Each demo user's profile, cart, wishlist, orders, registered devices and used benefits are kept in this browser's `localStorage` under a hashed user id — users never see each other's data, and signing in again with the same e-mail restores them. Who is signed in lives in `sessionStorage` (a refresh keeps you signed in; a new tab starts signed out). Sign-out keeps the account's data for next time; the guest bag moves into the account on sign-in. To reset everything, clear the site data for the page. |

---

## Run locally

```bash
npm install
npm run dev          # http://localhost:3000
npm run build && npm start   # production build
```

Requires Node 20+. Optional environment variables:

| Variable | Purpose | Default |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Canonical / Open Graph base URL | `https://www.rubaglobal.com` (from the Figma browser mock-up) |
| `NEXT_PUBLIC_SHOW_CONTENT_FLAGS` | Set `false` to hide the “Sample content / To confirm” labels once real data is in | shown |

## Project structure

```
src/
  app/                     routes (App Router)
    page.tsx               Home
    shop/ shop/[slug]/     Shop listing (US/SG/TW) + product detail
    technology/  about/  news/
    support/{how-to-use,shipping-returns,warranty,notice,faq}/
    cart/  checkout/  account/
  components/
    layout/                Header (floating pill nav, submenus, market switcher, mobile menu), Footer
    home/ pdp/ shop/ support/ ui/   page sections and shared UI (Pager, Accordion, Toaster, …)
    icons.tsx              icons exported as SVG from Figma (exact paths)
  config/                  site.ts (nav, footer, contact) · markets.ts (US/SG/TW/JP, currency)
  content/                 ALL page copy, kept out of components (home, pdp, technology, about, support, faq, shop)
  data/products.ts         product catalogue per market (from Figma)
  lib/                     store.tsx (market + cart, localStorage) · checkout.ts (integration boundary) · useCarousel.ts
public/images/             assets rendered from Figma (see “Assets” below)
```

Design tokens live in `src/app/globals.css` (`@theme`): the brief’s palette plus the exact colour
variables used in Figma (`#4f2a17` headings, `#fffaf8` cream, `#95847b` muted, `#f6be4f` star, …).
Fonts are self-hosted: **Plus Jakarta Sans** (display), **DM Sans** with `opsz 14` (body),
**Pretendard** (navigation), as specified in Figma. No substitutions.

## Localization

- `config/markets.ts` defines US (USD), Singapore (SGD), Taiwan (TWD, `zh-Hant`) and Japan (disabled — no design yet).
- The market switcher (“USD ⌄” pill, added per the Figma note *“네비바에 언어변경 첨부해서”*) changes catalogue, currency and copy.
- The Taiwan Shop is rendered in Traditional Chinese exactly as designed. Other pages have English designs only, so they stay English in every market.
- All copy lives in `src/content/*`; add a locale by adding a sibling object and selecting on `market.contentLocale` (see `content/shop.ts` for the pattern).

---

## Missing integrations & business data

| Area | Status | Where to plug in |
|---|---|---|
| Payment provider (card / PayPal) | **Not connected.** Payment step shows a clear notice; “Place order” returns “not placed, nothing charged”. | `lib/checkout.ts → placeOrder()` |
| Shipping rates, duties, tax | Not connected. Shown as “Calculated at checkout”. | `lib/checkout.ts → quoteShipping()` |
| Promotions / coupons | Engine works; **list intentionally empty**. Figma’s “RUBA10 · 10%” is labelled *sample promotion*. Black Friday “up to 42% off” and the coupon pack ($15/$25/$60/$100) appear only as approved campaign images. | `lib/checkout.ts → promotions` |
| Inventory | None. | — |
| Accounts, RUBA Passport, order history, device registration | Designed (15 frames) but need auth + backend; `/account` is an honest placeholder. | — |
| Reviews / ratings | Figma shows “5.0 · review 5” on every product and two identical “Jessica K.” cards. Treated as **layout placeholders** and labelled “Sample content”. | `data/products.ts → rating`, `content/home.ts → reviews` |
| FAQ answers | Questions are in Figma; **no answer copy** (all collapsed). Each shows “answer not supplied yet” + contact link. | `content/faq.ts`, `content/technology.ts` |
| Troubleshooting | Only “I can’t feel anything” has approved steps; the other 4 issues show “steps pending”. | `content/support.ts` |
| Q&A board, RUBA Assistant chat | Need a backend; the design’s board entries are sample data, so none are shown. | — |
| Press / News article URLs, news categories | Not supplied. Rows render without links; category chips disabled. | `content/support.ts`, `app/news/NewsList.tsx` |
| Technology videos | Product-structure, microcurrent and skin-layer visuals are **video fills** in Figma, which the Figma API can’t export. Poster frames are used. | `content/technology.ts → video` |
| Warranty length, phone line | Marked “To confirm” in Figma; kept that way. | `content/support.ts` |
| Legal: privacy, terms, company address, business registration | Not in the design. Add before launch. | `config/site.ts`, footer |

## Product data discrepancies (Figma vs brief) — need a decision

Figma values are used everywhere; nothing was silently “corrected”.

1. **Refill Kit (US)**: Shop shows **60 patches, $229**; Home card shows **$299**; brief says **50 patches**. SG Shop shows 50 patches, $149.
2. **Travel Kit (SG)**: Figma **15 patches (10 + 5 bonus)**; brief says **5 patches**.
3. **Custom Kit**: sold as 20 patches, but the product page’s “What’s Included” lists **Core-Active Patches × 10** plus two sleeves.
4. **Custom Kit price** was “499” without a currency in one frame; US$499 used.
5. **Clinical figures**: Figma has a **6th outcome — Smile lines / Nasolabial −21.9%** — not in the brief. The “Easy skin conditioning” chips swap Smile lines and Under-the-chin (−16.4 / −21.9) relative to the results card and the exploration modal; the majority mapping is used (Under the chin −16.4%, Smile lines −21.9%).
6. **Taiwan kits** (超值組合 / 家庭共享組合 / 雙人組合 / 入門組合 / 送禮組合) don’t map to the brief’s kit list at all; built exactly as designed.

## Clinical & regulatory claims to verify before publishing

- All six percentages, “P&K Skin Research Center · 23 adults 20s–50s · 4 weeks · 20 min twice weekly”.
- “Korea’s first wearable microcurrent device”, “Ultra-light 5.8 g”, “KC Certification Completed” and the registration certificate image.
- “Built on Materials Science Research at Yonsei University”, CTO credentials, “Backed by 15+ proprietary technologies” (in the campaign image).
- The modal’s own disclaimer is kept verbatim: *“RUBA is a cosmetic beauty device, not a medical device…”*.

Clinical bars are drawn **to scale** (value ÷ largest value) with a baseline marker, so the visual never exaggerates a result.

## Copy corrections made

- “Cleanese” → **Cleanse** (How to Use, step 01 tag).
- “Search Nwes” → **Search news**.
- Press headline “‘Luba’” → **‘RUBA’** (Notice).
- Body paragraphs: manual line breaks removed so text wraps naturally; editorial headline breaks kept.

## Assets

Figma’s asset download host (`figma.com`) is blocked from the build environment, so the original
image files could not be downloaded. Every image was **rendered from its exact Figma layer at its
placed size (1×)** — same crop, position and composition, but not retina-sharp and not the source
resolution. Icons and the RUBA logo are exact SVGs.

**Before launch:** allow `www.figma.com` (or export the originals) and replace `public/images/**` with
the source files at 2×; filenames map 1:1 to layer names in the content files. The product-detail
gallery thumbnails are 144px renders, so they act as jump links rather than enlargeable images.

---

## Page-by-page implementation & QA summary

Checked at 1440 px and 390 px (Chrome): no horizontal overflow, no broken images, no console errors.

| Page | Figma frames | Implemented | Notes |
|---|---|---|---|
| Header / Footer | Main Navbar variants, Site/Footer | Floating pill nav with hover/focus submenus (About, Technology, Support), active indicator, search, cart badge, market switcher, mobile menu, Esc to close, skip link | Footer identical on every page |
| Home | 43903 + 44085 / 44268 / 44451 | Hero + device card, device carousel (autoplay, pauses on hover, reduced-motion aware), Everyday life (4 slides × 2 cards), kit lineup, clinical before/after carousel (4), Real Stories, FAQ accordion | The four frames are carousel states |
| Shop | US 46069 · SG 45827 · TW 45949 | Tabs, product grid, wishlist toggle, quick add-to-cart, per-market catalogue/currency | Subscription tab: plans not supplied |
| Product detail | 44868 / 45139 + 6 modal frames | Gallery, sticky purchase panel (qty, subtotal, Add to Cart, Buy Now), all 14 editorial sections, clinical chart, “Personalize Your Care” modal (6 tabs, focus trap, Esc) | Same editorial for every kit (only one PDP design) |
| Technology | 46233 / 46378 / 46523 | Hero, anchors, Product Structure explorer (DEVICE / PATCH / CONTACT + Reset), Activate RUBA toggle with subtle pulse, How it works steps, FAQ, CTA | Videos → posters |
| About | 46668 | Hero, About, three core values, From Science to RUBA timeline | |
| Support · How to use | 49580 / 49694 / 49644 | One page, three tabs (How to Apply, Getting Started, Care & Maintenance), deep-linkable `#apply/#start/#care` | |
| Support · Shipping & Returns | 49747 | Shipping info, delivery tracker, estimates by country, return conditions and 5-step process | |
| Support · Warranty | 49927 | Situations, coverage, interactive troubleshooter, service process, Passport, help | “To confirm” labels preserved |
| Support · Notice | 50295 | Featured event, campaign cards, press list | |
| Support · FAQ & Q&A | 50366 | Search, category filter, accordion, Q&A notice, contact | |
| News | 47355 | Searchable article list | |
| Cart | 46843 / 46986 / 47141 / 47285 | Lines, qty, remove, promo (valid/invalid states), ship-to market, totals, empty state, persisted in localStorage | |
| Checkout | 48327 … 49192 | Contact + address validation (incl. P.O. box), step indicator, payment boundary, review, honest “not placed” result | Order Complete frames intentionally not reachable |
| Account | Onboarding + My page (15 frames) | Placeholder | Needs auth backend |

**Responsive:** no mobile frames exist in the file. Mobile/tablet layouts follow the desktop hierarchy
(stacked columns, 20 px gutters, scaled type, mobile menu) and should be reviewed by design.

**Accessibility:** semantic landmarks and headings, labelled controls, visible focus rings,
`aria-expanded/selected/pressed` on interactive elements, modal focus trap, live regions for cart
and search results, `prefers-reduced-motion` honoured globally.
