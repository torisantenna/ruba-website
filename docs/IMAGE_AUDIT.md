# RUBA — Image Quality Audit

_Generated from `src/lib/image-manifest.json` (run `npm run images` to refresh)._

## Summary

| | Count |
|---|---|
| Raster images audited (`public/images/**`) | 149 |
| ✅ Retina-ready (≥ 2× rendered size, genuine source) | 10 |
| 🟡 Improved but below 2× (genuine source, 1.6×) | 6 |
| 🔴 Still 1× — higher-resolution original required | 133 |
| Full-size payload, original PNG → WebP | 31.3 MB → 6.7 MB |

### Key finding
Every image in the repository was exported from Figma at **exactly 1× its rendered CSS size** (e.g. hero 1440×730,
news thumbnails 192×124, kit cards 281×269). On Retina / high-DPI screens each one is therefore enlarged 2–3× by the
browser, which is the cause of the soft, pixelated look. The rendered size column below equals the intrinsic size for
every file.

The genuine originals exist in the Figma file `xqOnqW8kEDtgyeEQjFy5nt` (page **Page 33**): 184 unique source images,
mostly 1254–2172 px wide. Hero sources: 1761×893, 1629×965, 1920×1138 and 2102×1068 px; kit composition sources
1920×2572 px; kit campaign sources 1920×1920 px.

**No image was upscaled, sharpened, smoothed or AI-enhanced.** Where no larger original could be retrieved the file is
served at its native 1× resolution (now as WebP with responsive variants). Detail that is not present in a source
file has not been "restored".

### What limited retrieval in this session
The workspace's network allowlist blocks `figma.com`, so original image files could not be downloaded directly.
Sixteen images were re-rendered from their Figma originals through the Figma plugin channel (kits 2×/3×, clinical
before/after 1.6–2×); that channel caps output at ~1.2 MP per image, so full-width banners could not exceed 1×.

### To finish the upgrade
1. Export each 🔴 image's Figma node at 2× (3× for ≤ 300 px assets; 2880 px wide for full-width banners — note the hero
   sources top out at 1629–2102 px, so 2880 px is not attainable for those without new photography).
2. Save it under `assets/image-masters/<same path as in public/images>` (same crop / aspect ratio, any of png/jpg/webp/tif).
3. Run `npm run images` — variants and the manifest are regenerated; components pick them up automatically.

## Delivery standards applied
- Photographs → WebP q90 (alpha kept at 100), Lanczos3 downscaling, no sharpening.
- Clinical before/after (`ba-*`) and graphics ≤ 200 px → **lossless** WebP.
- Original PNG kept as `<img src>` fallback (all existing URLs/Open Graph tags unchanged).
- `srcset` widths: 320 · 480 · 640 · 828 · 1080 · 1280 · 1440 · 1920 · 2400 · 2880 — only those ≤ the source width.
- Above-the-fold hero: `fetchpriority=high` + `<link rel=preload imagesrcset>`; all other images `loading=lazy`
  (carousel slides that must be ready before their transition are `eager` with low priority).
- Phones (390 px @3×) now receive a 1280 px WebP (~49 KB) instead of the 1440 px PNG (1.26 MB).

## Per-image audit

| Image | Category | Intrinsic | Rendered (CSS) | Target | Best source now | Status |
|---|---|---|---|---|---|---|
| `about/about-pouch.png` | Product / lifestyle / editorial | 585×643 | 585px | 1170px | 585px | 🔴 1× only — needs Figma original |
| `about/hero.png` | Hero / full-width banner | 1440×730 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `about/science.png` | Hero / full-width banner | 1440×561 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `about/value-confident.png` | Product / lifestyle / editorial | 1216×399 | 1216px | 2432px | 1216px | 🔴 1× only — needs Figma original |
| `about/value-effortless.png` | Product / lifestyle / editorial | 600×399 | 600px | 1200px | 600px | 🔴 1× only — needs Figma original |
| `about/value-everyday.png` | Product / lifestyle / editorial | 600×399 | 600px | 1200px | 600px | 🔴 1× only — needs Figma original |
| `home/ba-eye-after.png` | Clinical before/after | 313×327 | 313px | 626px | 501px | 🟡 1.6× master |
| `home/ba-eye-before.png` | Clinical before/after | 313×327 | 313px | 626px | 501px | 🟡 1.6× master |
| `home/ba-jawline-after.png` | Clinical before/after | 313×327 | 313px | 626px | 626px | ✅ 2×+ master |
| `home/ba-jawline-before.png` | Clinical before/after | 313×327 | 313px | 626px | 626px | ✅ 2×+ master |
| `home/ba-smile-after.png` | Clinical before/after | 313×327 | 313px | 626px | 501px | 🟡 1.6× master |
| `home/ba-smile-before.png` | Clinical before/after | 313×327 | 313px | 626px | 501px | 🟡 1.6× master |
| `home/ba-texture-after.png` | Clinical before/after | 313×327 | 313px | 626px | 501px | 🟡 1.6× master |
| `home/ba-texture-before.png` | Clinical before/after | 313×327 | 313px | 626px | 501px | 🟡 1.6× master |
| `home/device-slide-1.png` | Product / lifestyle / editorial | 626×307 | 626px | 1252px | 626px | 🔴 1× only — needs Figma original |
| `home/device-slide-2.png` | Product / lifestyle / editorial | 626×307 | 626px | 1252px | 626px | 🔴 1× only — needs Figma original |
| `home/device-slide-3.png` | Product / lifestyle / editorial | 626×307 | 626px | 1252px | 626px | 🔴 1× only — needs Figma original |
| `home/hero-lifestyle.png` | Hero / full-width banner | 1440×730 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `home/hero-popup.png` | Hero / full-width banner | 1440×730 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `home/hero-technology.png` | Hero / full-width banner | 1440×730 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `home/hero.png` | Hero / full-width banner | 1440×730 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `home/kit-custom-contents.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 843px | ✅ 2×+ master |
| `home/kit-custom.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 562px | ✅ 2×+ master |
| `home/kit-refill-contents.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 843px | ✅ 2×+ master |
| `home/kit-refill.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 562px | ✅ 2×+ master |
| `home/kit-routine-contents.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 843px | ✅ 2×+ master |
| `home/kit-routine.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 562px | ✅ 2×+ master |
| `home/kit-starter-contents.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 843px | ✅ 2×+ master |
| `home/kit-starter.png` | Product / lifestyle / editorial | 281×269 | 281px | 562px | 562px | ✅ 2×+ master |
| `home/life-coffee.png` | Product / lifestyle / editorial | 333×412 | 333px | 666px | 333px | 🔴 1× only — needs Figma original |
| `home/life-daily.png` | Product / lifestyle / editorial | 332×412 | 332px | 664px | 332px | 🔴 1× only — needs Figma original |
| `home/life-mytime.png` | Product / lifestyle / editorial | 333×412 | 333px | 666px | 333px | 🔴 1× only — needs Figma original |
| `home/life-reading.png` | Product / lifestyle / editorial | 332×412 | 332px | 664px | 332px | 🔴 1× only — needs Figma original |
| `home/life-rest.png` | Product / lifestyle / editorial | 333×412 | 333px | 666px | 333px | 🔴 1× only — needs Figma original |
| `home/life-study.png` | Product / lifestyle / editorial | 332×412 | 332px | 664px | 332px | 🔴 1× only — needs Figma original |
| `home/life-travel.png` | Product / lifestyle / editorial | 333×412 | 333px | 666px | 333px | 🔴 1× only — needs Figma original |
| `home/life-work.png` | Product / lifestyle / editorial | 332×412 | 332px | 664px | 332px | 🔴 1× only — needs Figma original |
| `home/review-1.png` | Product / lifestyle / editorial | 208×281 | 208px | 416px | 208px | 🔴 1× only — needs Figma original |
| `home/review-2.png` | Product / lifestyle / editorial | 208×281 | 208px | 416px | 208px | 🔴 1× only — needs Figma original |
| `home/ruba-device.png` | Icon / small graphic | 169×167 | 169px | 338px | 169px | 🔴 1× only — needs Figma original |
| `news/n1.png` | News thumbnail | 192×123 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n10.png` | News thumbnail | 192×124 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n2.png` | News thumbnail | 192×124 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n3.png` | News thumbnail | 192×123 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n4.png` | News thumbnail | 192×123 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n5.png` | News thumbnail | 192×123 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n6.png` | News thumbnail | 192×124 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n7.png` | News thumbnail | 192×124 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n8.png` | News thumbnail | 192×124 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `news/n9.png` | News thumbnail | 192×124 | 192px | 384px | 192px | 🔴 1× only — needs Figma original |
| `pdp/ba-strip-chin.png` | Clinical before/after | 412×89 | 412px | 824px | 412px | 🔴 1× only — needs Figma original |
| `pdp/ba-strip-eye.png` | Clinical before/after | 412×89 | 412px | 824px | 412px | 🔴 1× only — needs Figma original |
| `pdp/ba-strip-nasolabial.png` | Clinical before/after | 412×89 | 412px | 824px | 412px | 🔴 1× only — needs Figma original |
| `pdp/ba-strip-texture.png` | Clinical before/after | 412×89 | 412px | 824px | 412px | 🔴 1× only — needs Figma original |
| `pdp/benefit-easy.png` | Icon / small graphic | 176×296 | 176px | 352px | 176px | 🔴 1× only — needs Figma original |
| `pdp/benefit-gentle.png` | Icon / small graphic | 175×295 | 175px | 350px | 175px | 🔴 1× only — needs Figma original |
| `pdp/benefit-hygienic.png` | Icon / small graphic | 176×296 | 176px | 352px | 176px | 🔴 1× only — needs Figma original |
| `pdp/clinical-model.png` | Product / lifestyle / editorial | 625×641 | 625px | 1250px | 625px | 🔴 1× only — needs Figma original |
| `pdp/device-in-hand.png` | Product / lifestyle / editorial | 625×562 | 625px | 1250px | 625px | 🔴 1× only — needs Figma original |
| `pdp/explore-model.png` | Product / lifestyle / editorial | 540×367 | 540px | 1080px | 540px | 🔴 1× only — needs Figma original |
| `pdp/gallery-main.png` | Product / lifestyle / editorial | 624×453 | 624px | 1248px | 624px | 🔴 1× only — needs Figma original |
| `pdp/inc-cradle.png` | Product / lifestyle / editorial | 205×154 | 205px | 410px | 205px | 🔴 1× only — needs Figma original |
| `pdp/inc-modules.png` | Product / lifestyle / editorial | 225×122 | 225px | 450px | 225px | 🔴 1× only — needs Figma original |
| `pdp/inc-patch.png` | Product / lifestyle / editorial | 225×130 | 225px | 450px | 225px | 🔴 1× only — needs Figma original |
| `pdp/inc-refill-sleeve.png` | Icon / small graphic | 111×156 | 111px | 222px | 111px | 🔴 1× only — needs Figma original |
| `pdp/inc-starter-sleeve.png` | Icon / small graphic | 110×156 | 110px | 220px | 110px | 🔴 1× only — needs Figma original |
| `pdp/interview-cto.png` | Product / lifestyle / editorial | 587×313 | 587px | 1174px | 587px | 🔴 1× only — needs Figma original |
| `pdp/intro-device.png` | Product / lifestyle / editorial | 625×370 | 625px | 1250px | 625px | 🔴 1× only — needs Figma original |
| `pdp/kc-certificate.png` | Product / lifestyle / editorial | 341×481 | 341px | 682px | 341px | 🔴 1× only — needs Figma original |
| `pdp/korea-flag.png` | Icon / small graphic | 178×177 | 178px | 356px | 178px | 🔴 1× only — needs Figma original |
| `pdp/lifestyle-grid.png` | Product / lifestyle / editorial | 608×1024 | 608px | 1216px | 608px | 🔴 1× only — needs Figma original |
| `pdp/method-handheld.png` | Icon / small graphic | 55×150 | 55px | 110px | 55px | 🔴 1× only — needs Figma original |
| `pdp/method-patch.png` | Product / lifestyle / editorial | 210×100 | 210px | 420px | 210px | 🔴 1× only — needs Figma original |
| `pdp/model-cradle.png` | Product / lifestyle / editorial | 625×482 | 625px | 1250px | 625px | 🔴 1× only — needs Figma original |
| `pdp/module-patch.png` | Product / lifestyle / editorial | 444×430 | 444px | 888px | 444px | 🔴 1× only — needs Figma original |
| `pdp/semi-makeup-artist.png` | Product / lifestyle / editorial | 249×425 | 249px | 498px | 249px | 🔴 1× only — needs Figma original |
| `pdp/thumb-1.png` | Icon / small graphic | 144×144 | 144px | 288px | 144px | 🔴 1× only — needs Figma original |
| `pdp/thumb-2.png` | Icon / small graphic | 144×144 | 144px | 288px | 144px | 🔴 1× only — needs Figma original |
| `pdp/thumb-3.png` | Icon / small graphic | 144×144 | 144px | 288px | 144px | 🔴 1× only — needs Figma original |
| `pdp/thumb-4.png` | Icon / small graphic | 144×144 | 144px | 288px | 144px | 🔴 1× only — needs Figma original |
| `pdp/ultralight.png` | Product / lifestyle / editorial | 245×247 | 245px | 490px | 245px | 🔴 1× only — needs Figma original |
| `pdp/why-handheld.png` | Product / lifestyle / editorial | 271×292 | 271px | 542px | 271px | 🔴 1× only — needs Figma original |
| `pdp/why-patch.png` | Product / lifestyle / editorial | 272×292 | 272px | 544px | 272px | 🔴 1× only — needs Figma original |
| `shop/sg-premium.png` | Product / lifestyle / editorial | 386×365 | 386px | 772px | 386px | 🔴 1× only — needs Figma original |
| `shop/sg-travel.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/tw-duo.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/tw-family.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/tw-gift.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/tw-starter.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/tw-value.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/us-custom.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/us-gift.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/us-refill.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `shop/us-routine.png` | Product / lifestyle / editorial | 386×365 | 386px | 772px | 386px | 🔴 1× only — needs Figma original |
| `shop/us-starter.png` | Product / lifestyle / editorial | 385×365 | 385px | 770px | 385px | 🔴 1× only — needs Figma original |
| `support/apply-1.png` | Product / lifestyle / editorial | 556×270 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/apply-2.png` | Product / lifestyle / editorial | 556×270 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/apply-3.png` | Product / lifestyle / editorial | 556×270 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/apply-4.png` | Product / lifestyle / editorial | 556×270 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/apply-5.png` | Product / lifestyle / editorial | 556×270 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/care-charge.png` | Product / lifestyle / editorial | 569×307 | 569px | 1138px | 569px | 🔴 1× only — needs Figma original |
| `support/care-clean.png` | Product / lifestyle / editorial | 569×307 | 569px | 1138px | 569px | 🔴 1× only — needs Figma original |
| `support/care-hero-a.png` | Product / lifestyle / editorial | 292×310 | 292px | 584px | 292px | 🔴 1× only — needs Figma original |
| `support/care-hero-b.png` | Product / lifestyle / editorial | 292×310 | 292px | 584px | 292px | 🔴 1× only — needs Figma original |
| `support/care-replace.png` | Product / lifestyle / editorial | 569×307 | 569px | 1138px | 569px | 🔴 1× only — needs Figma original |
| `support/care-store.png` | Product / lifestyle / editorial | 569×307 | 569px | 1138px | 569px | 🔴 1× only — needs Figma original |
| `support/delivery-cart.png` | Product / lifestyle / editorial | 215×269 | 215px | 430px | 215px | 🔴 1× only — needs Figma original |
| `support/notice-blackfriday.png` | Product / lifestyle / editorial | 380×439 | 380px | 760px | 380px | 🔴 1× only — needs Figma original |
| `support/notice-coupon.png` | Product / lifestyle / editorial | 380×439 | 380px | 760px | 380px | 🔴 1× only — needs Figma original |
| `support/notice-hero.png` | Product / lifestyle / editorial | 878×534 | 878px | 1756px | 878px | 🔴 1× only — needs Figma original |
| `support/notice-popup.png` | Product / lifestyle / editorial | 380×439 | 380px | 760px | 380px | 🔴 1× only — needs Figma original |
| `support/return-conditions.png` | Product / lifestyle / editorial | 597×256 | 597px | 1194px | 597px | 🔴 1× only — needs Figma original |
| `support/ship-address.png` | Icon / small graphic | 89×89 | 89px | 178px | 89px | 🔴 1× only — needs Figma original |
| `support/ship-area.png` | Icon / small graphic | 113×113 | 113px | 226px | 113px | 🔴 1× only — needs Figma original |
| `support/ship-fee.png` | Icon / small graphic | 113×113 | 113px | 226px | 113px | 🔴 1× only — needs Figma original |
| `support/ship-processing.png` | Icon / small graphic | 113×113 | 113px | 226px | 113px | 🔴 1× only — needs Figma original |
| `support/ship-track.png` | Icon / small graphic | 89×89 | 89px | 178px | 89px | 🔴 1× only — needs Figma original |
| `support/start-1.png` | Product / lifestyle / editorial | 556×240 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/start-2.png` | Product / lifestyle / editorial | 556×240 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/start-3.png` | Product / lifestyle / editorial | 556×240 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/start-4.png` | Product / lifestyle / editorial | 556×240 | 556px | 1112px | 556px | 🔴 1× only — needs Figma original |
| `support/start-a.png` | Product / lifestyle / editorial | 399×270 | 399px | 798px | 399px | 🔴 1× only — needs Figma original |
| `support/start-b.png` | Product / lifestyle / editorial | 399×270 | 399px | 798px | 399px | 🔴 1× only — needs Figma original |
| `support/start-hero.png` | Product / lifestyle / editorial | 492×594 | 492px | 984px | 492px | 🔴 1× only — needs Figma original |
| `support/svc-1.png` | Icon / small graphic | 96×96 | 96px | 192px | 96px | 🔴 1× only — needs Figma original |
| `support/svc-2.png` | Icon / small graphic | 96×96 | 96px | 192px | 96px | 🔴 1× only — needs Figma original |
| `support/svc-3.png` | Icon / small graphic | 96×96 | 96px | 192px | 96px | 🔴 1× only — needs Figma original |
| `support/svc-4.png` | Icon / small graphic | 96×96 | 96px | 192px | 96px | 🔴 1× only — needs Figma original |
| `support/svc-5.png` | Icon / small graphic | 96×96 | 96px | 192px | 96px | 🔴 1× only — needs Figma original |
| `support/track-confirmed.png` | Icon / small graphic | 120×120 | 120px | 240px | 120px | 🔴 1× only — needs Figma original |
| `support/track-delivered.png` | Icon / small graphic | 120×120 | 120px | 240px | 120px | 🔴 1× only — needs Figma original |
| `support/track-placed.png` | Icon / small graphic | 120×120 | 120px | 240px | 120px | 🔴 1× only — needs Figma original |
| `support/track-preparing.png` | Icon / small graphic | 120×120 | 120px | 240px | 120px | 🔴 1× only — needs Figma original |
| `support/track-shipped.png` | Icon / small graphic | 120×120 | 120px | 240px | 120px | 🔴 1× only — needs Figma original |
| `support/w-coverage.png` | Icon / small graphic | 120×122 | 120px | 240px | 120px | 🔴 1× only — needs Figma original |
| `support/w-damaged.png` | Icon / small graphic | 122×122 | 122px | 244px | 122px | 🔴 1× only — needs Figma original |
| `support/w-not-working.png` | Icon / small graphic | 122×122 | 122px | 244px | 122px | 🔴 1× only — needs Figma original |
| `support/warranty-hero.png` | Product / lifestyle / editorial | 608×405 | 608px | 1216px | 608px | 🔴 1× only — needs Figma original |
| `support/warranty-passport.png` | Product / lifestyle / editorial | 588×516 | 588px | 1176px | 588px | 🔴 1× only — needs Figma original |
| `technology/cta-device.png` | Product / lifestyle / editorial | 420×317 | 420px | 840px | 420px | 🔴 1× only — needs Figma original |
| `technology/hero.png` | Hero / full-width banner | 1440×593 | 1440px | 2880px | 1440px | 🔴 1× only — needs Figma original |
| `technology/microcurrent-devices.png` | Product / lifestyle / editorial | 991×557 | 991px | 1982px | 991px | 🔴 1× only — needs Figma original |
| `technology/skin-layers.png` | Product / lifestyle / editorial | 1057×379 | 1057px | 2114px | 1057px | 🔴 1× only — needs Figma original |
| `technology/step-care.png` | Icon / small graphic | 159×144 | 159px | 318px | 159px | 🔴 1× only — needs Figma original |
| `technology/step-contact.png` | Icon / small graphic | 159×144 | 159px | 318px | 159px | 🔴 1× only — needs Figma original |
| `technology/step-delivery.png` | Icon / small graphic | 159×144 | 159px | 318px | 159px | 🔴 1× only — needs Figma original |
| `technology/structure-contact-poster.png` | Product / lifestyle / editorial | 440×439 | 440px | 880px | 440px | 🔴 1× only — needs Figma original |
| `technology/structure-device-poster.png` | Product / lifestyle / editorial | 299×437 | 299px | 598px | 299px | 🔴 1× only — needs Figma original |
| `technology/structure-patch-poster.png` | Product / lifestyle / editorial | 440×439 | 440px | 880px | 440px | 🔴 1× only — needs Figma original |
