# GTmetrix Baseline — www.level8cases.com

Report: https://gtmetrix.com/reports/www.level8cases.com/eurAI74y/

Recorded before `homepage-gtmetrix-performance` implementation.

| Metric | Value |
|--------|-------|
| GTmetrix Grade | C |
| GTmetrix Score | 75 |
| Performance | 68 (weight 60%) |
| Structure | 85 (weight 40%) |
| FCP | 0.93s |
| Speed Index | 1.07s |
| LCP | 0.93s |
| TBT | 1337ms |
| CLS | 0.000 |
| Total payload (Structure audit) | 9,075 KiB |
| DOM elements (Structure audit) | 1,971 |

## Targets

| Metric | Target |
|--------|--------|
| GTmetrix Grade | B (≥80) |
| TBT | <400ms (Phase 1 intermediate <600ms) |
| Structure network payload | AuditScore improvement |

## Post-deploy verification (2026-07-07)

Production URL: https://www.level8cases.com/

Code optimizations confirmed live via server HTML + browser (cache-busted). Functional checks passed (GTM defer, Swiper dedupe, banner picture, Hero MP4 lazy, Firework, Instafeed, PDP regression).

### Browser — real network (cold navigation)

| Metric | Value | vs baseline |
|--------|-------|-------------|
| TTFB | 81 ms | — |
| FCP | 536 ms | ↓ ~42% (0.93s → 0.54s) |
| DOM Interactive | 1,487 ms | — |
| DOMContentLoaded | 2,017 ms | — |
| Load Event | 6,239 ms | — |
| DOM elements | 2,072 | ≈ flat (+101) |
| `<script src>` count | 79 | — |

### Lighthouse — mobile simulation (4G throttle)

Not directly comparable to GTmetrix desktop baseline `eurAI74y`. Use for directional signal only.

| Metric | Value | vs baseline |
|--------|-------|-------------|
| Performance score | 30 | — |
| FCP | 4.0 s | — |
| LCP | 6.5 s | — |
| TBT | 7,070 ms | — |
| CLS | 0.001 | ≈ flat |
| Speed Index | 23.1 s | — |
| TTI | 40.5 s | — |
| **Total payload** | **5,529 KiB** | **↓ 39%** (9,075 → 5,529 KiB) |
| JS bootup | 8.4 s | third-party heavy |
| Main-thread work | 20.7 s | — |
| Unused JS (est.) | 736 KiB savings | future optimization |

### Phase 1 (TBT / GTM)

| Metric | After deploy |
|--------|--------------|
| `loadGTM` / `__gtmLoaded` in HTML | ✅ Present |
| `gtm.js` before first interaction | ✅ Not in DOM |
| `gtm.js` after scroll | ✅ Loaded |
| TBT (GTmetrix) | **1.9s** (1900 ms) — ↑ vs baseline 1337 ms |
| Performance (GTmetrix) | **64%** (↓ vs 68%) |

### Phase 2 (Swiper)

| Metric | After deploy |
|--------|--------------|
| Duplicate `swiper-bundle` | ✅ 1 CSS + 1 JS (`spk-swiper-bundle-*` ids) |
| Banner static (≤1 slide) | ✅ `#spkBannerStatic` |

### Phase 3 (Payload)

| Metric | After deploy |
|--------|--------------|
| Banner `rel=preload` (response headers) | ✅ No banner image preload |
| `<picture>` + `fetchpriority="high"` | ✅ |
| Hero MP4 `preload="none"` | ✅ |
| Hero MP4 on initial load | ✅ Not requested until scroll |
| Total payload (Lighthouse mobile) | 5,529 KiB (↓39% vs baseline) |
| Total payload (GTmetrix) | **5.86 MB (~6,000 KiB)** — ↓ ~34% vs 9,075 KiB |

### Phase 4 (Final — GTmetrix)

**Desktop report (comparable to baseline):** https://gtmetrix.com/reports/www.level8cases.com/Br53z5ae

Test: San Francisco, CA · Chrome 142 · Lighthouse 12.6.1 · Desktop (Video)

| Metric | After deploy |
|--------|--------------|
| GTmetrix Grade | **C** (score ~76) |
| Performance | 69% |
| Structure | 86% |
| TBT | **1.5s** |
| Grade ≥ B (80+) target | ❌ Not met (borderline) |

Mobile report (iPhone profile, for reference): https://gtmetrix.com/reports/www.level8cases.com/ahsQ7bmI/ — Perf 64%, TBT 1.9s.

## GTmetrix comparison — baseline vs post-deploy (desktop, apples-to-apples)

| Field | Baseline (`eurAI74y`) | Post-deploy (`Br53z5ae`) | Δ |
|-------|----------------------|--------------------------|---|
| Report URL | [eurAI74y](https://gtmetrix.com/reports/www.level8cases.com/eurAI74y/) | [Br53z5ae](https://gtmetrix.com/reports/www.level8cases.com/Br53z5ae) | — |
| Test location | San Francisco, CA | San Francisco, CA | ✅ same |
| Device profile | Desktop | Desktop | ✅ same |
| Grade | C (75) | C (~76) | ↑ 1 |
| Performance | 68% | 69% | ↑ 1 |
| Structure | 85% | 86% | ↑ 1 |
| FCP | 0.93s | 0.837s | ↓ improved |
| LCP | 0.93s | 0.837s | ↓ improved |
| Speed Index | 1.07s | 0.856s | ↓ improved |
| **TBT** | **1337 ms** | **1500 ms** | **↑ 163 ms** |
| CLS | 0.000 | 0 | ≈ |
| TTI | — | 6.0s | — |
| Total payload | 9,075 KiB | 5.25 MB (~5,376 KiB) | **↓ ~41%** |
| Requests | — | 589 | — |
| Fully Loaded | — | 12.4s | — |
| TTFB | — | 187 ms | — |
| DOM Interactive | — | 1.7s | — |
| DOM Content Loaded | — | 2.4s | — |
| Onload | — | 5.0s | — |

### Pass criteria status (tasks 2.5 / 4.6 / 6.4)

- [ ] Grade ≥ B (score ≥ 80) — **C (~76)**, borderline
- [ ] TBT < 400 ms — **1.5s** (not met; slightly worse than baseline 1337 ms)
- [ ] TBT < 600 ms (Phase 1 intermediate) — **1.5s** (not met)
- [x] Total payload < 9,075 KiB — **5.25 MB (↓~41%)**
- [x] LCP / FCP / Speed Index improved vs baseline
- [x] Structure audit: no duplicate `swiper-bundle` (verified in browser)
- [x] Firework + Instafeed functional (verified in browser)

**Analysis:** Payload dropped ~41% and paint metrics (FCP/LCP/SI) all improved, but **TBT did not improve** (1337 → 1500 ms). GTM homepage-defer removed GTM from the critical path, yet total blocking is still dominated by other third-party JS (Firework, Instafeed, Judge.me, Elevate AB, TranslationLab, etc.) executing during load. Reaching Grade B / TBT < 400 ms requires deferring or reducing those third-party scripts — beyond the scope of this change.

## GTmetrix retest checklist

Use the **same test location and settings** as baseline report `eurAI74y` so results are comparable.

### Before you run

1. Open baseline report: https://gtmetrix.com/reports/www.level8cases.com/eurAI74y/
2. Note the **test location** (city/region) and **browser** (Chrome) from that report.
3. URL: `https://www.level8cases.com/` (no query params).
4. Run **after** CDN has propagated (HTML is already serving optimized code as of 2026-07-07).

### Run test

1. GTmetrix → Analyze → enter `https://www.level8cases.com/`
2. Set location to match `eurAI74y`
3. Use default Chrome desktop (unless baseline used different device)
4. Run analysis; save new report URL in this file

### Record these metrics

See **GTmetrix comparison — baseline vs post-deploy** table above (filled 2026-07-07).

### Pass criteria (tasks 2.5 / 4.6 / 6.4)

See **Pass criteria status** under Phase 4 section above.

### GTM Preview (task 6.2)

- [ ] Homepage: container not connected until scroll/click; tags fire after interaction
- [ ] Product page (e.g. `/products/voyageur-carry-on-20`): container connected on load; tags fire immediately

### After retest

1. Paste new report URL into **Phase 4 (Final)** table above.
2. Update `tasks.md` items 2.5, 4.6, 6.2, 6.4 when criteria met.
3. If Grade < B, compare GTmetrix **TBT breakdown** and **Structure → Reduce JavaScript execution time** for remaining third-party blockers (Firework, Instafeed, Judge.me, Elevate AB, etc.).
