# BUN, the companion

After the intro, BUN jumps to the header and lives there. It reuses the intro's model, materials, rig and ear physics.

## How it is put together (`src/features/bun/`)

| Part | Job |
| --- | --- |
| `behavior/stateMachine.ts` | 22 states, each with priority, duration, cooldown, blend speed and next state |
| `behavior/behaviorController.ts` | The only thing that decides the pose: clicks, idle timers, cursor, scroll. Time is passed in, so it is testable |
| `animation/` | One small function per state returning the channels it moves |
| `hooks/useCompanionEvents.ts` | Sections, routes, links, scroll speed, copy email, header tone |
| `hooks/useSecretSequences.ts` | The typed words. Six letters in memory, cleared after 1.6 s, never stored |
| `components/` | The canvas, accessories, the button and the options menu |
| `physics/`, `game/` | Ear springs, shuttle flight, the badminton game (loaded only when opened) |

## Things to try

- Click the head, an ear, the nose or the tail. Three quick clicks; then far too many.
- Type `BUNNY`, `HELLO`, `DANCE`, `SLEEP`, `CARROT` or `RESET` outside any form field.
- Leave the page alone: a yawn at 30 s, sitting at 60 s, asleep at 90 s.
- Scroll very fast. Open the 404 page.
- The `⋯` beside BUN has the same actions for touch and keyboard, plus hide, keep still, sound and reset.

## What is remembered

`localStorage` key `bun-prefs`, this device only: enabled, sound, keep still, words found, best rally, visited. No identifiers. If storage is blocked it is held in memory.

## Decisions

- Orange (`#FF4D24`) where the brief said pink.
- The site has no light/dark switch, so the squint and relax reactions follow the light and dark chapters.
- The site has no contact form. If one is added, after the server answers:
  `window.dispatchEvent(new CustomEvent('bun:form', { detail: { ok: true } }))`
- Copying the email address only gets a nod. Nothing claims a message was sent.
- BUN keeps to one perch and does not walk over to project previews, so it never covers page content.
- `B` and `D` shortcuts wait 450 ms so that typing a word does not toggle them.

## Checks

`npm test` covers the behaviour rules, shuttle physics and the browser behaviour. `scripts/bun-shots.mjs` photographs each state; `scripts/bun-demo.mjs` records the clips in `docs/companion/`.
