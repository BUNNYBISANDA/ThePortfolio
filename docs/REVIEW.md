# Review and test record — 27 December 2026

## Automated checks (production build)
- `npm run lint`, `npm run typecheck`, `npm run build`: clean.
- `npm test`: **46 / 46 passed** (routes, internal links, first-screen content at 4 sizes, overflow and clipped headings at 8 widths, interactions, no-WebGL, reduced motion, no-JavaScript, 3D mount with GPU, axe WCAG 2.2 A/AA rules on 6 routes × 2 widths).

## Lighthouse (local server, Windows laptop, headless Chromium)
Lab results on one machine. They are not field data and will differ once hosted.

| Page | Performance | LCP | TBT | CLS |
| --- | --- | --- | --- | --- |
| Home, mobile, no GPU (static drawing) | 100 · 100 · 90 · 63 (cold first run) | 0.9–2.0 s | 60–4,340 ms | 0 |
| Home, desktop, no GPU | 98–100 | ≤ 0.3 s | ≤ 20 ms | 0–0.099 |
| **Home, mobile, with 3D** | **74–77 — below the 90 target** | 1.0 s | 1.1–1.5 s | 0 |
| Home, desktop, with 3D | 94–100 | ≤ 0.3 s | 30–200 ms | 0 |
| /overview and Hook case study | 100 | ≤ 0.9 s | ≤ 70 ms | ≤ 0.026 |

Accessibility, best practices and SEO scored 100 on every audited page.

The mobile 3D cost is three.js start-up and shader compilation under 4× CPU throttling. Deferring it to first scroll would raise the score but move the stall into the scroll.

INP was not measured (it needs real users).

## Intro (added later the same day)
- Frames rendered at exact timestamps at 320, 375, 390, 430, 768, 1440 and 1920 px; recorded previews in `docs/intro/`.
- Tests confirm the final letters and dot sit within 1.5 px of the hero at 320, 390, 768, 1440 and 1920 px.
- Frame pacing for one play-through on this laptop: median 16.7 ms, 95th percentile 16.8 ms, worst single frame 67 ms and 250 ms across two runs (most likely the scene compiling as it mounts).
- Lighthouse, home page with a GPU and the intro playing: desktop 97 (LCP 0.3 s, TBT 150 ms); **mobile 70** (LCP 1.1 s, TBT 3.1 s). Accessibility 100 on both. The table below was measured before the intro existed.
- Fixed in review: first word visible before being lifted, sphere and paws hidden inside the head, face display greying out, inner ears too faint, mascot pushed off-screen on phones.
- Not checked: sound by ear, real phones, Safari/iOS, Firefox.

## Visual passes
1. **Composition:** monogram redrawn (first version read as “PJ”); name/button collisions, headline over portrait, overflowing numerals.
2. **Motion and continuity:** storefront render verified against wireframe; thread no longer retraces itself; dash animations fixed; shuttlecock exploded view kept in frame; hydration error in page transition fixed.
3. **Mobile, accessibility, performance:** clipped headings at 320 px, cropped shop sign, stacked index text, contrast, software-WebGL blocking, on-demand rendering on phones.

## Not verified
- No physical phone, Safari/iOS or Firefox testing.
- No screen-reader pass by a person; axe catches only part of WCAG.
- Frame rate on low-end hardware.

## Known limitations
- AttendX and the industrial work are shown with synthetic demonstrations; there are no real screenshots.
- The Thread is decorative and hidden from assistive technology.
- The mobile Thread is a simpler margin line.
