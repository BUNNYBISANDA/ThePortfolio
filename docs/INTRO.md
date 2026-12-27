# BUN — the opening sequence

## Behaviour
- Plays on the home page once per browser session, about 6 seconds.
- Skip button from first paint; Escape, Tab, scrolling or resizing also skip.
- Never plays with reduced motion, on a `#section` link, or without JavaScript.
- No WebGL (or software rendering): a 1.5 s still of the mark and name.
- Replay: the BUN button in the hero, "Replay intro" in the footer, or `/?intro=1`.
- Sound is synthesised in the browser and off until the visitor turns it on.
- To switch the intro off for one browser: `localStorage.setItem('bun-intro', 'off')`.

## Storyboard and timing (`src/features/intro/config.ts`)
| Time | Beat |
| --- | --- |
| 0.00 | Ears rise, one ahead of the other |
| 0.45 | Paws on the edge; looks left, right, at you; ducks |
| 1.16 | Hauls up BISANDA |
| 2.15 | Hauls up JAYATHILAKA carrying the first line; slips at 2.55 |
| 3.05 | Jumps on top, notices what is missing |
| 3.62 | Returns with the sphere, throws it; bounce, lock at 4.52 |
| 4.55 | Proud; an ear flops and is put right |
| 5.15 | Name travels to its hero position, BUN to its perch, backdrop opens |

`T` holds the main beats and `SPEED` scales everything. Small in-between offsets are in `BunnyAnimator.ts`.

## Source map
| File | Role |
| --- | --- |
| `bunny/RoboBunny.ts`, `BunnyEars.ts`, `BunnyEyes.ts`, `materials.ts` | the character: geometry only |
| `bunny/BunnyRig.ts` | applies a pose: telescoping two-segment arms for exact paw contact, clipping |
| `pose.ts` | every animation control (position, squash, head, ears, eyes, paws, words, dot) |
| `BunnyAnimator.ts` | GSAP master timeline, baked at 120 Hz, plus ear spring-dampers |
| `layout.ts`, `typography.ts`, `IntroTypography.tsx` | measures the real hero; HTML letters share the WebGL coordinates |
| `BunnyIntro.tsx`, `IntroLighting.tsx`, `SignatureDot.ts` | scene |
| `IntroController.tsx` | session, skip, fallback |

To change an expression, tween `eyeOpen`, `eyeSize`, `slant`, `happy`, `lookX/Y`, `headRoll` and the ear values.

## Debugging
Open `/?intro=debug`, then in the console `__intro.seek(2.6)`. `node scripts/intro-frames.mjs <url> <dir> 1440x900,390x844` renders stills; `node scripts/intro-assets.mjs <url>` records video and re-exports the model.

## Assets
- `public/identity/bun-mark.svg` — the mark, for avatars and profiles.
- `public/identity/bun.glb` — the character in its rest pose, for Blender or other tools (about 2.3 MB, not optimised, no animation or skeleton). The site builds BUN from code and does not load this file.
- `docs/intro/*.webm` — desktop and mobile previews (no sound).

## Honest limits
Modelled procedurally because Blender was not available. The rig is a hierarchy of rigid parts, not a skinned armature. Animation lives in code, so it is not in the GLB.

The intro ends with BUN jumping to its perch in the header, where the [companion](COMPANION.md) takes over.
