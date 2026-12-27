# Engineered Chaos — portfolio of Bisanda Jayathilaka

Next.js 16 (App Router) · React 19 · TypeScript (strict) · Three.js / React Three Fiber · Tailwind 4 + CSS.

## Run it

Requires Node 20.9 or newer.

```bash
npm install
npm run dev            # http://localhost:3000
npm run build && npm start
```

| Command | What it does |
| --- | --- |
| `npm run typecheck` | Route types + `tsc` |
| `npm run lint` | ESLint (Next core-web-vitals + TypeScript) |
| `npm test` | Playwright: routes, links, interactions, fallbacks, overflow at 8 widths, axe |
| `npm run shots -- <url> <dir> <widths>` | Review screenshots |
| `npm run audit -- <url> [--gpu]` | Lighthouse (server must be running) |
| `npm run geo` | Regenerate the map paths in `src/content/geo.ts` |

First test run on a new machine: `npx playwright install chromium`.

## Creative system

- **Idea:** *Engineered Chaos*. Disorder resolving into structure: particles to lattice, loose records to dashboard, wireframe to storefront.
- **Monogram:** one continuous path on a 12 × 12 grid (`public/identity/`). Two round bowls make the B; the J hooks into the shared baseline.
- **The Thread:** a single vermilion line routed orthogonally through layout anchors (`<i data-thread />`), crossing the page once per chapter and ending where the final monogram begins.
- **Colour:** Obsidian `#090909`, Carbon `#151515`, Ivory `#F2F0EB`, Bone `#FAF9F6`, Vermilion `#FF4D24`, Grey `#898989`. Small text on light grounds uses `#C2320F` so it passes contrast.
- **Type:** Instrument Sans (condensed for display), Instrument Serif italic, IBM Plex Mono. All open source, self-hosted by `next/font`.
- **Motion:** 150 ms feedback · 320 ms interface · 800 ms reveals · 1100 ms spatial.

## Layout of the code

```
src/content/      all facts and copy that changes (edit here)
src/features/     one folder per chapter
src/experience/   the two WebGL scenes
src/components/   header, Thread, shortcuts, monogram
src/app/          routes: / · /overview · /work/[slug]
src/styles/       tokens and chapter styles
```

## Behaviour worth knowing

- **3D is optional.** It is skipped for reduced motion, data saver, very low memory, no WebGL 2 or a software renderer; a drawn version is shown instead.
- **One WebGL scene** is mounted at a time in practice (hero and shuttlecock are lazy and pause offscreen).
- **Shortcuts:** `B` blueprint, `D` developer readings, `?` help. They ignore typing and modifier keys and can be switched off in the help dialog.
- GSAP drives the intro only. Lenis, Zustand and Drei are deliberately not used.

- **Intro:** BUN, the mascot, builds the name on first visit. See [docs/INTRO.md](docs/INTRO.md).
- **Companion:** BUN then lives in the header, with reactions, typed secrets and a small badminton game. See [docs/COMPANION.md](docs/COMPANION.md).

See [docs/CONTENT.md](docs/CONTENT.md), [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/REVIEW.md](docs/REVIEW.md).
