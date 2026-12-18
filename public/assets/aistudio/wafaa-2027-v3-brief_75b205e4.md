# Build brief: an Arabic New Year 2027 surprise website ("مفاجأة 2027 لوفاء") as a React project for Google AI Studio Build

Build one complete website as a normal multi-file React project (layout and rules in §0). This is a personal romantic gift, not a landing page: a dark, cinematic, RTL Arabic experience that runs on a phone, opens with a joke, and ends with fireworks.

This is version 3 of the brief. The structure, the Arabic copy, the palette, the type and the gate joke are **locked**: reproduce them exactly. On top of that, everything tagged **[ENHANCE]** adds new features and a richer motion system. Those parts are the main point of this version, not optional extras. Where an enhancement and a locked rule collide, the locked rule wins and the enhancement bends.

## 0. Platform, project layout and how to read this brief

**Platform.** This is built in Google AI Studio's **Build mode** as a **web app** (React, the Build default). It is a normal multi-file project, not a single HTML file. I will send the work in phases, as separate chat messages. Build only the phase you are asked for, leave everything else untouched, run the build after every phase, and fix every error and warning (TypeScript included) before you reply. Reply in at most 8 lines: what you built, which files changed, anything you could not do.

**Stack (fixed):** React + TypeScript (strict) + Vite + Tailwind CSS v4 + the `motion` package, which is what Build mode scaffolds by default. `motion` is for enter/exit transitions, drag and layout animation; everything continuous is CSS or the shared rAF engine (§1, §17). Add no other npm package: no GSAP, no particle library, no `react-youtube`, no icon pack (icons and hearts are inline SVG, as specified).

**What this app is not:** it uses no Gemini or other AI feature, no API key, no Firebase, no login, no database and no Google Workspace. Do not add any "AI chip" features. If the template includes a Node/Express `server.ts`, keep it as a plain static server (Vite middleware in development, `dist/` in production); it must start without `GEMINI_API_KEY` or any other environment variable. The finished site must also work as a pure static build (`vite build` into `dist/`) so it can be hosted anywhere. In `metadata.json` use the name `مفاجأة 2027 لوفاء` and request **no** frame permissions.

**How to write the CSS.** §2–§17 give exact CSS values. Implement them as plain CSS (variables from `tokens.css`, plus one `.css` file per component, imported by that component) using the numbers as written. Use Tailwind only for trivial layout utilities, or not at all; never convert a pixel-exact spec into a long string of utility classes.

**Locked** (reproduce exactly): the section order, every Arabic word written in bold or in quotes in §6–§13, the palette, the four display fonts and where each is used, the gate's dodging logic, the fireworks engine, the song behaviour.

**[ENHANCE]** (build these in the spirit described): the countdown, the midnight moment, the envelope, the word-by-word reveals, the star field, the "her wish" section, the gallery lightbox, the days-together counter, the extra animation, lite mode. Their Arabic is listed in §20 and nowhere else. Do not invent more Arabic copy and do not add romantic paragraphs of your own.

**Priority when two rules conflict:** (1) exact Arabic copy and correct RTL, (2) smooth on a mid-range Android phone, (3) the visual spec, (4) enhancements.

### Project layout

A suggestion; keep every file focused (aim for under about 300 lines) and keep TypeScript strict.

```
index.html          lang="ar" dir="rtl", title, description, theme-color, viewport (§3), <noscript> message (§20)
metadata.json       name only, no permissions
public/
  photos/           photo-01.jpg … photo-09.jpg      (I add these, §14)
  fonts/            Norsal, AmiraTypo, GraphicSchool, Galaxy, Cairo-Variable   (I add these, §3)
src/
  main.tsx          mounts <App/>; imports styles in this order: tokens, fonts, base, components, type-tuning (last)
  App.tsx           the experience state machine: gate → intro → site, plus replay
  config.ts         CONFIG, PHOTOS, asset()
  text.ts           TEXT: every visible Arabic string
  styles/           tokens.css, fonts.css, base.css, type-tuning.css
  engine/           raf.ts (shared loop), clock.ts (now() with ?now=), fireworks.ts, ambient.ts
  hooks/            useReveal, useCountdown, useSong, useReducedMotion, useLiteMode, useScrollProgress, useParallax, usePointerFine
  components/       Background, FloatingHearts, ClickHearts, burst, HeartDefs, ProgressBar, MusicButton, Ornament, Kicker, Words, Frame, Lightbox, Reveal
  screens/          Gate.tsx, Intro.tsx
  sections/         Hero.tsx, Countdown.tsx, Letter.tsx, Memories.tsx, Wishes.tsx, HerWish.tsx, Surprise.tsx, Finale.tsx, MidnightMoment.tsx
```

### React rules (follow all of them)

1. **State machine:** `phase: 'gate' | 'intro' | 'site'` lives in `App`. A `session` counter drives replay: `<Experience key={session}/>` remounts the whole tree, which resets everything. The global state classes the spec uses (`opened`, `entered`, `lite` on `<html>`) are toggled from effects.
2. **No per-frame React state.** Scroll-, pointer- and time-linked values (progress bar, parallax, cursor glow, timeline fill, countdown ring, fireworks) are written straight to refs, `style.transform` or CSS variables from the shared rAF engine (`engine/raf.ts`: `subscribe(fn)` returns an unsubscribe; the loop runs only while there are subscribers and the tab is visible). React state is for coarse changes only: phase, open/closed, countdown seconds, lightbox index.
3. **The gate's "no" button** gets its listeners as **native** `addEventListener(..., { passive:false })` calls inside an effect, never as React `onTouchStart` / `onPointerDown` props: React registers touch handlers as passive, so `preventDefault()` would be ignored. Measure it in `useLayoutEffect` plus a `ResizeObserver`.
4. **StrictMode runs effects twice in development.** Every effect must clean up after itself and be idempotent (rAF subscriptions, observers, timers, canvas loops, localStorage reads). Create the YouTube player once, as a module-level singleton behind `useSong`.
5. **Words, never letters:** `<Words>` splits text by word only and renders real spaces between inline-block spans, with `aria-label` on the wrapper and `aria-hidden` on the spans. Never use `dangerouslySetInnerHTML`; the wish is rendered as text.
6. **Reveal:** `useReveal` / `<Reveal>` adds the `in` class once and disconnects the observer; the stagger comes from the CSS variable `--i`.
7. **Replay:** bump `session`, clear any module-level state explicitly (gate attempts, fireworks, lanterns, envelope), keep the song playing and keep the saved wish.
8. **TypeScript:** strict, with minimal hand-written types for `window.YT` and `onYouTubeIframeAPIReady`; no other `any`.
9. **Hash skip:** `App` reads `#letter`, `#memories` … once on load and skips the intro as §7 says.
10. **AI Studio preview runs the app inside an iframe:** keep every overlay `position:fixed`, never depend on `window.top`, and open WhatsApp or YouTube only from a user gesture.

### Config and copy

```ts
// src/config.ts
export const CONFIG = {
  SONG_URL: 'https://youtu.be/wNut8QshEx0',   // any YouTube link form, or a bare 11-character id
  SONG_VOLUME: 55,
  NEW_YEAR_AT: '2027-01-01T00:00:00+02:00',    // midnight, Cairo time
  TOGETHER_SINCE: '',                           // 'YYYY-MM-DD'; empty = hide the days counter completely
  WHATSAPP_NUMBER: '',                          // digits only with country code, e.g. 20xxxxxxxxxx; empty = WhatsApp opens its contact picker
};
export const asset = (path: string) => import.meta.env.BASE_URL + path;   // for files in public/
// PHOTOS: see §14
```

`src/text.ts` holds every visible Arabic string, grouped by section: the locked copy from §6–§13 character for character, and the new strings from §20. Components read from it; there are no Arabic literals in JSX.

## 1. Non-negotiable technical rules

- A normal multi-file React + TypeScript + Vite project (layout in §0), with no separate backend. All CSS lives in `src/styles/` and in per-component `.css` files; all code in `src/`.
- No CDN, no Google Fonts link, no external CSS or JS, and no runtime request to any other site. Every graphic (hearts, ornaments, icons, grain, lantern, envelope, seal) is inline SVG or CSS in the source. **Photos and font files are static assets in `public/photos/` and `public/fonts/`** (exact names in §3 and §14), referenced through `asset()` in code and as root URLs (`url('/fonts/…')`) in CSS. Never write `public/` inside a URL (Vite serves that folder from the site root) and never use a `./public/…` path. Never embed photos or fonts as base64 and never invent image files: I add the real files myself. The site must still look good if any file is missing (fallbacks in §3 and §14).
- The only network dependency allowed is YouTube, used for the song. Everything else works offline once the site has loaded. The site is served over HTTPS (Cloud Run or any static host); the song needs a connection.
- `<html lang="ar" dir="rtl">`. The whole page is right-to-left. Numbers and Latin strings that must stay left-to-right (the year "2027", the card numbers "01"–"04", the kicker) get `direction: ltr` explicitly.
- Mobile first, built for a phone held in one hand. Test at 360px wide, at 390px, and on desktop 1440px.
- No placeholder text, no lorem ipsum, no emoji decoration beyond the ones written in the copy below.
- Semantic, accessible markup: `button` for anything clickable, `aria-label` on icon-only controls, `aria-live` where text updates, visible focus rings, `alt` text on photos, `aria-hidden` on decoration.
- **Performance budget:** 60fps on a mid-range Android phone. Animate only `transform` and `opacity`; use `filter` and `backdrop-filter` only on small or one-off elements, never in a continuous loop over a large area. One shared `requestAnimationFrame` loop drives every continuous effect (stars, cursor glow, parallax, progress bar, fireworks); it is started and stopped by `IntersectionObserver` and paused on `visibilitychange`. Use `will-change` only while an element is actually animating. Read layout, then write layout; never interleave them. Details and the lite-mode switch are in §17.
- **Arabic and RTL pitfalls, follow all of them:** never split Arabic into single letters (it breaks the cursive joins; split by word only, and keep real space characters between the word spans); never apply `letter-spacing` to Arabic (only to Latin text and numerals that are set `direction:ltr`); on every `background-clip:text` heading add bottom padding so descenders are not clipped and set `-webkit-text-fill-color:transparent`; prefer logical properties (`inset-inline-start`, `margin-inline-end`, `padding-inline`) and use physical `left`/`right` only where this brief says so (music button bottom-left, YouTube host bottom-right).
- **Phone details:** `touch-action:manipulation` and `-webkit-tap-highlight-color:transparent` on buttons; any `<textarea>` or `<input>` at `font-size:16px` or larger (smaller makes iOS zoom the page); `-webkit-backdrop-filter` next to every `backdrop-filter`; `100svh`, never bare `100vh`; `overscroll-behavior:none` on the body while an overlay is open.
- **Fonts without flashing:** the gate and the intro stay at `opacity:0` until `document.fonts.load()` has resolved for Galaxy and Norsal, or 1200ms have passed, whichever comes first, so she never sees the question in a fallback face.

## 2. Palette (exact values, use these tokens)

```
--ink:    #f6e6e0   main text
--ink-2:  #e3b0a0   rose-gold, secondary text
--ink-3:  #a2807a   muted
--rose:   #e3a893   accent
--rose-2: #f4d9a6   soft gold (same as --gold)
--deep:   #0b0306   midnight black, page background
--wine:   #1a050d   dark cherry
--line:   rgba(227,176,160,.22)
```

Other values used directly:

- Burgundy for gradients: `#3a0a1a`. Cherry for cards and glows: `#5a0f2a`.
- Heart particles: `#e3697f`. Big heart gradient: `#ff7a9a` → `#e3697f` (34%) → `#b02848` (70%) → `#8a1235`.
- Buttons: gradient `#f4d9a6` → `#e3a893`, text `#2a0712`.
- Big "2027" numerals: gradient `#fff1cf` → `#f4d9a6` (38%) → `#e3b0a0` (68%) → `#c98a6b`.
- Fireworks palette: `#f4d9a6`, `#fff1cf`, `#e3a893`, `#e3b0a0`, `#ff7a9a`, `#c98a6b`.
- Easing used everywhere: `cubic-bezier(.22,.61,.36,1)`.
- Layout: content column `max-width: 720px` (780px at ≥900px), side padding `22px` (28px at ≥600px, 34px at ≥900px).
- Enhancements may use alpha variants and tints of the tokens above (a star is `--ink` at .25–.9 alpha; a lantern is `--rose-2` and `--rose`), never a new hue. Two extra easing tokens: `--ease-back: cubic-bezier(.34,1.4,.64,1)` (only for small pops: diamonds, seal, heart squash, digits) and `--ease-io: cubic-bezier(.65,0,.35,1)` (only for large set-piece moves: envelope flap, midnight overlay). Everything else keeps `cubic-bezier(.22,.61,.36,1)`.

## 3. Typography: four Arabic faces plus one fallback, loaded from `public/fonts/`

The four display faces come from harflibrary.com. I will download them and put them in `public/fonts/` with these exact base names: `Norsal`, `AmiraTypo`, `GraphicSchool`, `Galaxy`, plus an optional `Cairo-Variable`. Declare each in `src/styles/fonts.css` with `@font-face`, `font-display:swap`, and a `src` list that tries every format so whichever one I drop in works, for example `url('/fonts/Norsal.woff2') format('woff2'), url('/fonts/Norsal.ttf') format('truetype'), url('/fonts/Norsal.otf') format('opentype')`. Norsal is declared as a variable face with `font-weight:100 900`. A missing file must fall silently into the fallback stack and never break the layout. Fallback stack for every rule: `'Cairo', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif`.

| Face | Weights | Used for |
|---|---|---|
| **Norsal** | variable 100–900 | The workhorse. Body default at 300. The letter paragraphs (400), the hero headline, the wish cards, the surprise paragraph, the section kickers, photo captions, the letter signature (700), the final love line (700), and the giant "2027" numerals in the finale (700). It is the only one of the four with Latin glyphs, so it also carries the year and the numbers. |
| **Amira Typo** | 400 | The hero name وفاء عادل and the finale line كل سنة وإنتي معايا يا وفاء ❤️. Nowhere else. |
| **Graphic School** | 400 | Section titles only: شوية لحظات من حكايتنا, حاجات نفسي تحصل لنا في السنة الجديدة, and the surprise lead وعايزك تعرفي حاجة.... |
| **Galaxy** | 400 | Two places only: the opening question بتحبني؟ and the intro title سنة جديدة.. ونفسي كل سنيني تكون معاكي ❤️. |
| **Cairo** | 200–900 | Fallback for everything: `public/fonts/Cairo-Variable.woff2` if I provide it, otherwise the device's own Arabic font. |

Put this "type tuning" block in `src/styles/type-tuning.css`, imported last in `main.tsx`, so that it overrides every earlier size. Keep it, in this order, or the type will not look right:

```css
.name{font-size:clamp(2.5rem,12vw,5.2rem);line-height:1.56;letter-spacing:0}
.headline{font-size:clamp(1.2rem,4.9vw,1.8rem);line-height:1.75}
.intro-title{font-size:clamp(1.55rem,6.4vw,2.6rem);line-height:1.9}
.sec-title{font-size:clamp(1.28rem,5.2vw,1.85rem);line-height:1.95}
.surprise-lead{font-size:clamp(1.3rem,5.4vw,1.95rem);line-height:1.95}
.letter-p{font-size:clamp(1rem,4vw,1.16rem);line-height:2.1}
.letter-sign{font-size:clamp(1.05rem,4.2vw,1.3rem)}
.card-text{font-size:clamp(1.02rem,4.2vw,1.18rem);line-height:1.85}
.surprise-text{font-size:clamp(1.04rem,4.3vw,1.3rem);line-height:2.05}
.final-line{font-size:clamp(1.15rem,4.8vw,1.7rem);line-height:1.85}
.final-love{font-size:clamp(1.18rem,5vw,1.65rem);line-height:1.85}
.year{letter-spacing:.01em}
.cap,.feature-cap{font-size:clamp(.95rem,3.7vw,1.06rem);line-height:1.85}
@media(min-width:900px){
  .name{font-size:5.4rem}.headline{font-size:1.9rem}.intro-title{font-size:2.5rem}
  .sec-title{font-size:1.95rem}.surprise-lead{font-size:2rem}.letter-p{font-size:1.18rem}
  .card-text{font-size:1.2rem}.surprise-text{font-size:1.34rem}.final-line{font-size:1.75rem}
  .cap{font-size:1.06rem}
}
@media(min-width:1200px){.name{font-size:5.8rem}}
```

Head metadata (in `index.html`): `<title>مفاجأة 2027 لوفاء</title>`, description `مفاجأة رأس السنة 2027 لوفاء`, `theme-color` `#0b0306`, viewport `width=device-width, initial-scale=1, viewport-fit=cover`.

## 4. Page flow, in this order

1. **Gate** (fixed overlay, first thing she sees): the "بتحبني؟" question with two buttons.
2. **Intro** (fixed overlay, second screen): the title, a line, one button.
3. **Hero**: year, her name, headline, one line, a live countdown to 2027, scroll cue.
4. **Letter**: a sealed envelope that opens into the love letter, with one polaroid photo.
5. **Memories**: one large photo, an optional days-together counter, then a timeline of seven more.
6. **Wishes**: four numbered cards.
7. **Her wish** (new): she writes her own wish for 2027, it floats away as a lantern, and she can send it to me on WhatsApp.
8. **Surprise**: a big beating heart that opens one paragraph.
9. **Finale**: fireworks, 2027, closing lines, replay.
10. **Lightbox** overlay for any photo, now a swipeable gallery.
11. **Midnight moment** overlay (new): fires by itself if the page is open when the clock reaches 2027.

Persistent chrome across the whole page: a 2px scroll-progress bar pinned to the top, a small round music button pinned bottom-left, and a hint bubble that appears above it. A hidden 200×112 YouTube player sits bottom-right at `opacity:.02`, `pointer-events:none`.
Also persistent (new): a soft cursor glow on devices with a fine pointer (§15), and the ambient star field behind everything (§5).

## 5. Background system (behind everything, fixed)

```css
.bg{position:fixed;inset:0;z-index:0;pointer-events:none;overflow:hidden;
  background:radial-gradient(125% 95% at 50% -18%,#3a0a1a 0%,#1a050d 40%,#0b0306 74%,#0b0306 100%)}
```

Five children inside it:

- **Glow 1**: 78vmax circle, `top:-34vmax; right:-24vmax`, `opacity:.42`, `filter:blur(70px)`, `radial-gradient(circle,rgba(150,30,70,.55),rgba(150,30,70,0) 66%)`, drifting `28s ease-in-out infinite` (translate −4vmax/+3vmax, scale to 1.08).
- **Glow 2**: 64vmax circle, `bottom:-28vmax; left:-18vmax`, `opacity:.3`, colour `rgba(227,168,147,.5)`, drifting `34s` the opposite way (scale to 1.06).
- **Grain**: `inset:-20%`, `opacity:.055`, tiled 180×180 SVG `feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"` inlined as a data URI.
- **Vignette**: `radial-gradient(78% 62% at 50% 42%,rgba(11,3,6,0) 38%,rgba(6,2,3,.62) 100%)`.
- **Ambient** [ENHANCE]: one `<canvas id="ambient">` filling the layer, DPR capped at 2. Stars: 70 on desktop, 40 on phones, radius .4–1.3px, colours `--ink` and `--rose-2` at .25–.9 alpha, each twinkling on its own sine period of 2.5–7s. Dust: 18 soft gold motes (radius 1–2.5px, alpha .15–.4) rising slowly with a gentle sideways sway. Shooting star: one every 9–16s, a 1.2px line 90–140px long fading from gold to transparent, crossing the upper 40% of the screen on a slight diagonal in .9s. The whole layer shifts `translateY` by `scrollY × 0.04` (capped at 60px) for depth. It draws on the shared rAF loop and is a single static frame under reduced motion.

Decorative ornament used under the gate question, above the letter and in the finale (`.orn`): a centred flex row with two 1px hairlines `min(84px,20vw)` wide fading out at both ends (`linear-gradient(90deg,transparent,var(--line),transparent)`), and between them a 5×5px square with a 1px `rgba(227,176,160,.55)` border rotated 45°.

Section kickers (`.kicker`, e.g. "ذكرياتنا"): `.78rem`, colour `--rose`, with a 26px hairline on each side, 12px gaps, centred, `margin-bottom:20px`.

## 6. Screen 1 — the gate ("بتحبني؟")

A full-screen overlay, `z-index:61`, `padding:34px 22px`, `background:radial-gradient(120% 100% at 50% 20%,#3a0a1a 0%,#1a050d 54%,#0b0306 100%)`. Its inner column is `max-width:560px` (680px at ≥900px). Content: the ornament, the question, a line that will hold the jokes, then the two buttons stacked with 16px gap.

- Question: Galaxy, `clamp(2.6rem,15vw,4.9rem)`, `line-height:1.52`, `padding-bottom:.14em`, filled with `linear-gradient(100deg,#f4d9a6 0%,#fff1cf 46%,#e3a893 74%,#f4d9a6 100%)`, `background-size:230% 100%`, clipped to the text, with a `shine` animation `13s linear infinite` sweeping `background-position` from `0% 50%` to `230% 50%`, plus `filter:drop-shadow(0 0 26px rgba(244,217,166,.32))`. Text: **بتحبني؟**
- Main button: **بحبك موت والله ♥** — the standard gold pill (see buttons below).
- Second button: **لا مش بحبك 🙂** — ghost style: transparent-ish, `rgba(227,176,160,.3)` border, `--ink-2` text, `font-size:.9rem`, `min-height:50px`. Its inner text sits in a `<span>`.

### The gate behaviour (this is the heart of the joke, get it exact)

The "no" button can never be clicked. It dodges.

- Listen on it for `pointerenter`, `pointerdown`, `touchstart`, `mousedown`, `click`, `focus`, and `keydown`. Every one of them calls `preventDefault()` and `stopPropagation()` and triggers an escape.
- Measure the button's untransformed rectangle once with `getBoundingClientRect()` while its transform is temporarily `none` (re-measure on `resize`, on `orientationchange` after 260ms, on `document.fonts.ready`, and once 60ms after load).
- On each escape: increment the attempt counter, wiggle, grow the main button, print a joke, then jump.
- Jump: try up to 80 random positions inside the viewport with `padding:10px`, `topPad:26px`, `bottomPad:30px`. Reject any position whose rectangle would come within 16px of the main button, and any position within 62px of the pointer that triggered it (when there was a pointer). Apply the winner as `transform: translate(dx, dy)` relative to the measured base rect. If nothing passes, fall back to `(10px, 26px)`.
- Wiggle: clear the previous class, force reflow (`void el.offsetWidth`), then add one of `is-shake`, `is-spin` (a full 360° spin, `transform` animated), or `is-shrink` (scale down). On every fourth attempt there is a 55% chance of the spin; otherwise 34% chance of shrink, else shake.
- Speed: the jump happens after `max(50, 150 - attempts*12)` ms, so it gets faster every try. On `pointerdown`, `touchstart`, `click`, `focus` and keyboard it jumps immediately.
- Growth: the main button scales to `min(maxScale, 1 + attempts*0.075)` where `maxScale = (window.innerWidth*0.92) / buttonWidth`, so it swells until it nearly fills the width. Its glow ramps too: `box-shadow` combining `0 18px 54px -12px rgba(244,217,166,A)`, `0 0 (26+attempts*11)px rgba(244,217,166,B)` and `inset 0 1px 0 rgba(255,255,255,.4)`, where A goes `.3 → .75` and B goes `.16 → .5` as attempts climb to 7.
- Jokes under the question, one per failed attempt, chosen at random and never the same one twice in a row (`.gate-line` reserves `min-height:2.6em` so nothing jumps): حاولي تاني 😂 / ماتعبيش نفسك / الزرار ده بيتكسف / بجد؟ بعد كل ده؟ / الإجابة الصح هي الزرار التاني / الزرار ده هربان من زمان / مش هينفع كده خالص / إحنا لسه في الأول 😅
- Keyboard: Enter or Space on the "no" button is blocked the same way. Tab-focusing it makes it flee.
- When the main button is pressed: fire a burst of 20 hearts at its centre with 95px spread, add `leaving` to the gate, add `gone` after 1150ms, and start the song inside that same tap (see music). `leaving` fades opacity over 1.1s, scales to 1.06, blurs to 10px, and fires a gold flash pseudo-element (a `radial-gradient(45% 34% at 50% 52%,rgba(244,217,166,.42),transparent 70%)` that runs `0 → .85 opacity at 22% → 0` in 1.1s).
- While the gate is up, the page behind must not scroll: `html:not(.opened){overflow:hidden;height:100%}`.
- With `prefers-reduced-motion`, the button still dodges but jumps instantly, with no spin and no wiggle.

### Gate enhancements [ENHANCE]

None of these may change the dodge logic above.

- **Entrance:** once the fonts are ready, the ornament draws outward from the centre (the hairlines scale from 0 to full, .9s), the question rises 18px and fades in over 1.2s, then the joke line and the two buttons follow at +.35s and +.55s. Pure CSS, driven by one class.
- **Dodge trail:** each time the "no" button jumps, it leaves 5–7 tiny sparkles (2–4px, gold or rose) where it was, drifting up 14px and fading in .7s. Pool the nodes; never more than 24 alive.
- **Proximity tease (fine pointers only):** when the pointer comes within 140px of the "no" button, nudge its inner `<span>` 6–10px directly away from the pointer, springing back when the pointer leaves. Skipped on touch devices.
- **Joke line:** each new joke fades and slides in (opacity 0 to 1, `translateY(8px)` to 0, 380ms) instead of swapping instantly; re-trigger the animation with the same reflow trick as the wiggle.
- **Yes press:** besides the hearts and the flash, one gold ring expands from the button centre (1px border, `scale(.4)` to `scale(5)`, opacity .7 to 0, 1s), and the phone vibrates `navigator.vibrate?.([18,40,18])`. Each dodge vibrates `navigator.vibrate?.(12)`. Vibration calls must never throw when unsupported.
- **React:** the "no" button's listeners follow React rule 3 in §0 (native, `passive:false`).

## 7. Screen 2 — the intro

Same fixed overlay idea, `z-index:60`, `background:radial-gradient(120% 100% at 50% 18%,#3a0a1a 0%,#1a050d 52%,#0b0306 100%)`, inner column `max-width:640px`, centred.

- Ornament.
- Title, Galaxy, `text-shadow:0 0 40px rgba(227,105,127,.35)`: **سنة جديدة.. ونفسي كل سنيني تكون معاكي ❤️** — the last phrase تكون معاكي ❤️ is wrapped in a `white-space:nowrap` span with a non-breaking space before the heart so it never breaks mid-phrase.
- Sub line: **في حاجة صغيرة عايز أقولها لحد غالي عليا أوي...**
- Gold pill button: **افتحي مفاجأتك ❤️**
- Small note: **هدية صغيرة مني ليكي** (`.72rem`, `rgba(227,176,160,.55)`).

On press: add `opened` to `<html>`, add `entered` 70ms later, fire a burst of 16 hearts from the button centre with 70px spread, add `leaving` to the intro (opacity 0, `scale(1.07)`, `blur(12px)`, 1.15s/1.5s), then `gone` (display:none) at 1250ms. If the page is opened with a hash (`#letter`, `#memories`…) skip the intro instantly and scroll to that section.

### Intro enhancements [ENHANCE]

- **Word-by-word entrance:** split the title and the sub line into one `<span>` per **word** (never per letter), keeping a real space character between spans. Each word goes from `opacity:0; translateY(14px)` to visible over .9s, 140ms apart, starting when the intro screen appears. The nowrap phrase `تكون معاكي ❤️` stays one span and counts as one unit. The heart then gives one soft pulse. The button and the small note fade in 300ms after the last word.
- Render the title and the sub line through `<Words>`, which keeps the full text readable by screen readers (React rule 5 in §0).
- A slow radial glow behind the title breathes (`scale` 1 to 1.08, 7s, opacity .5 to .8, alternate).

## 8. Section 1 — hero

Full-height (`min-height:100svh`), centred, `padding:110px 0 92px`.

- Backdrop photo: one of their photos, full-bleed behind the text, `width:138%`, centred at `top:46%`, `opacity:.44`, `filter:saturate(.84)`, with a slow Ken Burns on entry — `transform` from `scale(1.03)` to `scale(1.16)` over `52s ease-in-out infinite alternate`, starting only once `html.entered`. Over it, a scrim: `radial-gradient(76% 64% at 50% 44%,rgba(11,3,6,.42) 0%,rgba(11,3,6,.76) 56%,rgba(11,3,6,.95) 100%)`. It is `aria-hidden` with an empty `alt`.
- Floating hearts layer inside the section (10 hearts).
- Kicker: **2027** — `.78rem`, `direction:ltr`, `letter-spacing:.34em`, colour `--rose`.
- Name, Amira Typo, filled with `linear-gradient(100deg,#f4d9a6 0%,#e3a893 22%,#fff1cf 48%,#e3a893 74%,#f4d9a6 100%)`, `background-size:230% 100%`, clipped to text, `shine` animation `11s linear infinite`, `filter:drop-shadow(0 0 30px rgba(227,105,127,.34))`: **وفاء عادل**
- Headline, Norsal 400, max-width `22em`: **كل سنة وإنتي أجمل حاجة في حياتي**
- One line, `--ink-2`, max-width `28em`: **2027 جاية.. وأجمل حاجة نفسي أخدها معايا للسنة الجديدة هي إنتي.**
- Scroll cue: an anchor to `#letter` containing the word **كملي معايا** and, under it, a 1px × 44px line that pulses (`scaleY .4 → 1`, opacity `.35 → 1`) on a `2.6s` loop.
- Entry stagger: the five hero elements rise 22px and fade in over 1.3s, with delays `0.15s, 0.34s, 0.55s, 0.74s, 0.92s` after `html.entered`.

### Live countdown [ENHANCE]

Sits between the one-line sentence and the scroll cue, as a sixth hero element (entry delay `1.1s`).

- Label: **باقي على 2027** (`.78rem`, `--ink-3`, centred, 10px below).
- Four glass cells in a row (gap 8px, `direction:rtl`, so days is on the right): **يوم / ساعة / دقيقة / ثانية**. Cell: `min-width:62px`, padding `12px 10px 10px`, radius 14px, `1px solid var(--line)`, background `linear-gradient(165deg,rgba(90,15,42,.45),rgba(26,5,13,.55))`. Digits in Norsal 700, `clamp(1.5rem,7vw,2.1rem)`, `direction:ltr`, `font-variant-numeric:tabular-nums`, two digits minimum (days may be three). The unit label sits under the digits, `.68rem`, `--ink-3`.
- **Digit change:** only the digit that changed animates: the old digit slides up 55% and fades while the new one rises in from below, 380ms. The seconds cell also gets a faint ring that pulses once a second.
- **Clock source:** `now = Date.now() + clockOffset`. If the page URL has `?now=<ISO date>` (for my testing, e.g. `?now=2026-12-31T23:59:45+02:00`), set `clockOffset` so the page believes that is the current time and keeps ticking from it. Tick with a timeout aligned to the next whole second (not `setInterval` drift), pause while the tab is hidden, and recompute on `visibilitychange`.
- **Under 24 hours:** drop the days cell (the row re-centres). **Under 60 seconds:** the digits turn `--rose-2` and the cells glow.
- **At zero:** the whole strip is replaced by one line, **2027 بدأت** (Norsal 700, `--rose-2`, soft glow), and the midnight moment (§13b) fires. If the page is opened after the target time, show **2027 بدأت** straight away and do not fire the moment. Never show negative numbers or a frozen `00:00:00`.
- Accessibility: `role="timer"`, `aria-live="off"`, and an `aria-label` refreshed once a minute (template in §20); do not announce every second.

## 9. Section 2 — the letter

Standard section padding `clamp(84px,13vh,150px) 0`. Ornament at the top. Then a letter card: `border-radius:24px` (28px at ≥900px), padding `clamp(30px,7.2vw,56px) clamp(22px,6.4vw,50px)`, background `linear-gradient(168deg,rgba(90,15,42,.6),rgba(42,7,18,.78) 46%,rgba(18,5,9,.88))`, `1px solid rgba(227,176,160,.17)`, a deep drop shadow plus two inner glows, and a 1px gold hairline across the top from 12% to 88% that fades at both ends.

- Head: a 13px heart glyph between two 5px diamond outlines.
- Polaroid photo, `width:min(70%,220px)` (56%/230px at ≥600px, 46%/268px at ≥900px), centred, tilted `-2.4deg` (`-0.8deg` and `scale(1.02)` on hover), with a strip of tape across the top: 72×22px, `rotate(-3.5deg)`, `linear-gradient(100deg,rgba(244,217,166,.34),rgba(244,217,166,.15))`, thin gold border. The photo is a `.frame` (see photos), `data-cap="وفاء وإسلام"`.
- Then the letter itself, six paragraphs, each revealing on scroll with a 110ms stagger (`--i`), `text-wrap:pretty`, `margin:0 0 1.15em`:

  1. **وفاء..**
  2. **مش عارف أبدأ منين بصراحة. كل ما أقعد أفكر أكتبلك حاجة، أحس إن الكلام كله صغير قدام اللي جوايا.**
  3. **إنتي بقيتي جزء من يومي بشكل مش عارف أوصفه. أصحى الصبح وإنتي أول حاجة في دماغي، واليوم يعدي وأنا مستني أحكيلك أي حاجة حصلت، حتى لو تافهة. وأول ما أشوف اسمك على الشاشة، الدنيا بتهدى شوية.**
  4. **والحقيقة اللي عايز أقولها: مش بس الأيام اللي بنقعد فيها سوا هي الحلوة. أي يوم عادي، أي مشوار، أي قعدة مفيش فيها حاجة بتحصل.. بيبقى ليه طعم تاني وإنتي فيه. إنتي بتخلي الحاجة البسيطة تبان حلوة من غير ما تحاولي.**
  5. **عايز 2027 تبقى فيها ذكريات أكتر. عايز نضحك كتير، ونتخانق شوية ونتصالح، ونعمل حاجات صغيرة نقعد نحكيها بعد سنين ونضحك عليها. عايز نكبر مع بعض وإحنا لسه بنقول نفس الكلام ده.**
  6. **وأنا مش محتاج السنة تبقى كاملة. مش محتاج كل حاجة تبقى مظبوطة. محتاج بس تكوني جانبي. لو إنتي معايا، أنا أقدر أعدّي أي حاجة.**

- Signature: **إسلام**, Norsal 700, `--rose-2`, with a 15px rose heart beside it and a hairline that runs from the signature to the edge of the card, fading out.

### The envelope [ENHANCE]

The letter does not simply appear: it comes out of an envelope. The envelope and the letter card share one grid cell (`display:grid`, both children in `grid-area:1/1`) so nothing jumps when the envelope leaves.

- **Closed state:** an envelope drawn in CSS/SVG, `width:min(84%,360px)`, `aspect-ratio:3/2`, body `linear-gradient(160deg,#5a0f2a,#2a0712)` with a 1px `rgba(244,217,166,.3)` border and a soft shadow; a triangular flap on top (`transform-origin:top`); a wax seal at the flap's tip: 58px circle, `radial-gradient(circle at 35% 30%,#ff7a9a,#b02848 55%,#8a1235)`, a debossed heart in the middle, a thin highlight, beating gently (`scale` 1 to 1.06, 2.4s). Under it the hint **دوسي على الختم** (`.74rem`, muted). The letter card behind it starts at `opacity:0; translateY(60px) scale(.96); pointer-events:none`.
- **Opening** (a tap on the seal or the envelope, **or** automatically once 55% of the envelope has been in view for 1.2s, so she is never stuck): the seal pops (`--ease-back`, scale 1 to 1.25 to 0, fading out, 6 tiny hearts burst from it); the flap rotates open in 3D (`perspective:900px`, `rotateX` 0 to 180deg, .9s, `--ease-io`); the letter slides up and settles (`translateY(60px)` to 0, opacity 0 to 1, .9s, delay .45s); then the envelope sinks and fades (`translateY(24px)`, .7s) and is set to `display:none` at the end. Total about 2s. The letter's paragraph reveals start only after it has opened.
- **Reduced motion, or the page opened with `#letter`:** the envelope is hidden and the letter is already open.

### Ink reveal for the letter [ENHANCE]

Paragraphs 2–6 reveal **word by word** instead of as a block: each word goes from `opacity:0; translateY(6px)` to visible, 38ms apart (shrink the gap so one paragraph never takes more than 1.6s), with no blur (too heavy with this many words). Words only, real spaces kept between the spans, `text-wrap:pretty` preserved. Paragraph 1 (**وفاء..**) and the signature keep the normal block reveal. The `Words` component keeps the full text readable by screen readers (`aria-label` on the paragraph, `aria-hidden` on the word spans).

## 10. Section 3 — memories

- Kicker: **ذكرياتنا**
- Title, Graphic School, max-width `20em`, centred: **شوية لحظات من حكايتنا**
- Lede, centred, `--ink-2`, max-width `30em`: **كل صورة من دول ليها يوم، وكل يوم ليه حكاية.**
- Feature photo: a large square polaroid, `max-width:400px` (430px at ≥900px), padding `8px 8px 0`, `border-radius:9px`, warm glow shadow, `data-cap="الملكة"`, and under it the caption **وأحلى حاجة في الحكاية كلها.. إنتي**.
- Then a vertical timeline of seven photos (`.rail`): an `<ol>`; a 1px vertical line down the inline-start edge (from `top:4px` to `bottom:4px`, at 9px from the start, fading at both ends); each item indented `38px` with an 11×11px diamond marker (1px rose border, dark fill, rotated 45°) at `top:24px`. Frames alternate rotation: odd `-1.4deg`, even `+1.2deg`, straightening to `rotate(0) scale(1.015)` on hover. Each item is a photo plus a caption under it (`--ink-2`, `clamp(.95rem,3.7vw,1.06rem)`).
- The seven, in order (caption shown under each, and the lightbox caption in brackets):

  1. **وأي مشوار بنمشيه.. بيفضل ذكرى وإنتي فيه** [في الطريق]
  2. **يوم البحر.. والدنيا كلها كانت هادية** [يوم البحر]
  3. **وإنتي بتضحكي.. الدنيا بتبقى أبسط** [ضحكتك]
  4. **والفرح لما يكون معاكي.. بيبقى حاجة تانية** [الفرح]
  5. **وقربك.. أأمن حاجة فيا** [قربك]
  6. **مش محتاج غير اللحظة دي** [اللحظة دي]
  7. **وكل ليلة.. نفس الأمنية** [كل ليلة]

- At ≥900px the timeline becomes two columns (`1fr 1fr`, column gap `clamp(28px,4vw,56px)`, `align-items:start`): odd items in column 1, even in column 2 pushed down by `margin-top:78px`; the vertical line and the diamonds disappear.

### Memories enhancements [ENHANCE]

- **Days together (optional):** if `CONFIG.TOGETHER_SINCE` is a valid past date, show a small glass pill under the lede: **بقالنا** + the number of whole days since that date + **يوم سوا**. The number is Norsal 700, `--rose-2`, `direction:ltr`, and counts up from 0 over 2.2s (ease-out) the first time it becomes visible, then stays exact (Cairo calendar days). If the value is empty or invalid, render nothing and leave no gap.
- **The timeline draws itself:** the 1px vertical line gets a brighter fill layer whose `scaleY` follows scroll progress through the timeline (set a CSS variable `--p` from the shared rAF loop, `transform-origin:top`). Each diamond is dim until the fill passes it, then lights up (fills with `--rose`, soft glow) with one small pop (`--ease-back`, scale 1 to 1.6 to 1, 500ms). The two-column layout (≥900px) has no line, so there each item simply reveals.
- **Developing print:** every photo starts as an undeveloped print and "develops" the first time it is revealed: `filter:brightness(.55) sepia(.65) saturate(.4)` easing to `none` over 1.8s. No blur in this effect.
- **Gentle parallax:** inside each frame the image sits in a `.ph` wrapper (`overflow:hidden`, same radius) and is drawn at `scale(1.08)`; its `translateY` follows the frame's position in the viewport by at most ±12px. Transform only, on the shared rAF loop, off in lite mode and under reduced motion.
- **Tilt (fine pointers only):** the feature photo tilts up to 6° toward the pointer (`perspective:900px`) with a soft light sheen that follows it, easing back on leave.

## 11. Section 4 — wishes

- Kicker: **أمنيات 2027**
- Title, Graphic School: **حاجات نفسي تحصل لنا في السنة الجديدة**
- Four cards in a grid: one column, gap 15px, becoming two columns at ≥600px (gap 18px). Card: padding `26px 24px 27px` (`30px 28px 32px` at ≥600, `32px 30px 34px` and `min-height:186px` at ≥900), `border-radius:20px`, `1px solid rgba(227,176,160,.15)`, background `linear-gradient(165deg,rgba(90,15,42,.5),rgba(26,5,13,.6))`, and on hover/active lift `translateY(-4px)`, brighter border and a rose-gold glow, with a soft radial highlight fading in from the top-right corner. Transitions `.7s`.
- Each card has a top row: the number (`01`–`04`, `.7rem`, `letter-spacing:.2em`, `direction:ltr`, muted rose-gold) on one side, a 24px line icon on the other (stroke `--rose`, `stroke-width:1.15`, `fill:none`, round caps), then the text.
- The four icons, exact SVG paths in a `0 0 24 24` viewBox:
  1. Smiley: `<circle cx="12" cy="12" r="8.6"/><path d="M8.4 14.1c.9 1.6 2.1 2.4 3.6 2.4s2.7-.8 3.6-2.4"/><circle cx="9.3" cy="9.9" r=".7" fill="currentColor" stroke="none"/><circle cx="14.7" cy="9.9" r=".7" fill="currentColor" stroke="none"/>`
  2. Two linked rings: `<circle cx="9.4" cy="12" r="5.7"/><circle cx="14.6" cy="12" r="5.7"/>`
  3. Photo with a rising arrow: `<rect x="3.2" y="6.4" width="14.4" height="11.8" rx="2.6"/><path d="M3.2 15.1l3.9-3.9 3.4 3.4 2.4-2.1 4.7 4.5"/><circle cx="13.2" cy="10" r="1.15"/><path d="M6.4 3.6h11a2.8 2.8 0 0 1 2.8 2.8v9.2"/>`
  4. Upward trend: `<path d="M3.4 17.4l4.6-4.6 3 3 5.2-6.2"/><path d="M15.4 9.2h3.9v3.9"/>`
- Card texts, in order: **ضحكتك متغيبش عني.** / **نفضل سند لبعض مهما حصل.** / **نعيش ذكريات كتير نحكيها ونضحك عليها.** / **وكل سنة نكون أقرب لبعض من اللي قبلها.**

### Wishes enhancements [ENHANCE]

- Cards enter from alternating sides (odd from the right, even from the left, 36px) with a 140ms stagger, instead of straight up.
- Each icon draws itself on reveal: give every path `pathLength="1"` and animate `stroke-dasharray:1; stroke-dashoffset:1` to 0 over 1.3s; the two filled eye dots of the smiley fade in at the end.
- One tiny four-point sparkle in the card's top corner twinkles once after the card appears.
- Fine pointers: the existing radial highlight follows the pointer inside the card. Touch: a quick press state (`scale(.985)`, 160ms).

## 11b. Section 4b — her wish [ENHANCE]

A new section between the wishes and the surprise. Same section padding, centred, content column `max-width:560px`.

- Kicker: **أمنيتك إنتي**
- Title, Graphic School (same class as the other section titles): **وإنتي.. نفسك في إيه في 2027؟**
- Lede, `--ink-2`, max-width `28em`: **اكتبي أمنيتك، وأنا هسمعها.**
- A `<textarea>`: `min-height:124px`, radius 18px, `1px solid var(--line)`, the same card gradient as the wish cards, Norsal 300 at **16px or larger**, `dir="rtl"`, `maxlength="280"`, `rows="4"`, `enterkeyhint="done"`, `autocomplete="off"`, placeholder **اكتبي هنا...**, `aria-label="أمنيتك لـ2027"`. Focus: a rose-gold ring and a soft outer glow. Under it a live counter `0 / 280` (`direction:ltr`, `.72rem`, muted).
- Button (gold pill): **طلعي الأمنية**. Disabled and dimmed until the text has at least 3 characters. Ctrl/Cmd+Enter also submits.
- **On submit:** the textarea fades out; a **sky lantern** (inline SVG: a rounded trapezoid body with a warm gradient from `--rose-2` to `--rose`, a small glowing flame, a thin string) rises from where the box was, swaying on a sine (±24px), shrinking to .45 and fading as it leaves the top of the viewport, over about 7s, with a faint glitter trail. Two smaller decorative lanterns follow 0.9s and 1.7s later. One transform/opacity animation each, no filters. Haptic `navigator.vibrate?.(20)`.
- Then the form is replaced by her wish in a quote card (`--ink`, `border-inline-start:2px solid var(--rose)`, padding 14px 18px, no italics) and under it the line **أمنيتك طلعت للسما.. وهنحققها سوا إن شاء الله.** (Norsal 400, `--ink-2`, `clamp(1.02rem,4.2vw,1.18rem)`), and below that two buttons: a gold pill **ابعتيها لإسلام**, and a ghost button **اكتبي أمنية تانية**.
- **ابعتيها لإسلام** opens WhatsApp in a new tab (`rel="noopener"`): `https://wa.me/<CONFIG.WHATSAPP_NUMBER>?text=<encodeURIComponent(TEXT.wishWhatsappPrefix + wish)>`. If `WHATSAPP_NUMBER` is empty, use `https://wa.me/?text=…` so WhatsApp lets her choose the contact.
- **Memory:** save the wish in `localStorage` (try/catch around every access; the page must work when storage is unavailable). When she comes back, the section opens directly in the sent state with her wish unchanged; **اكتبي أمنية تانية** clears it. Replay (§13) does **not** clear it.
- Set the wish with `textContent`, never `innerHTML`.
- Reduced motion: no lantern flight; the form simply swaps to the thank-you state.
## 12. Section 5 — the surprise

Centred, `min-height:92svh`.

- Lead line, Graphic School: **وعايزك تعرفي حاجة...**
- A round heart button, `min(190px,56vw)` square, `border-radius:50%`, no background, centred. Inside it: three concentric halo rings (12% inset, 1px rose border) that expand from `scale(.62)` to `1.06` while fading, on a `3.8s` loop with delays `0s`, `1.9s`, `0.95s` (the third ring dimmer); a heart SVG at `52%` width filled with the heart gradient, `drop-shadow(0 0 22px rgba(227,105,127,.6))`, beating on a `2.8s` loop (`1 → 1.075 at 14% → 1 at 28% → 1.045 at 42% → 1 at 56% → 1`); and under it the hint **دوسي على القلب** at `bottom:-26px`, `.74rem`, muted.
- Behind the button, a bloom: `min(560px,120vw)` circle, `radial-gradient(circle,rgba(244,217,166,.42),rgba(227,168,147,.14) 42%,transparent 68%)`, that plays once when tapped (`scale .25 → 1.25`, opacity `0 → 1 at 30% → 0`, 2.1s).
- The paragraph, hidden until tapped: opacity 0, `translateY(16px)`, `blur(8px)`, then over 1.4s to fully visible. Text: **أنا مش مستني السنة الجديدة عشان أقولك إني بحبك.. أنا بحبك في كل يوم، في كل وقت، وفي كل لحظة بتعدي وإنتي فيها في حياتي.**
- On tap: hide the hint, reveal the paragraph, replay the bloom, and fire a burst of 18 hearts with 110px spread. Tapping again is harmless (idempotent).

### Surprise enhancements [ENHANCE]

- The paragraph reveals **word by word** (55ms apart, capped at 2.4s in total; words only) instead of one blur-in. The original block transition stays as the reduced-motion fallback.
- On tap the heart does a squash-and-release (`scale` .86 to 1.18 to 1, 650ms, `--ease-back`) before going back to its beat, a gold shockwave ring expands from it (1px border, `scale(.3)` to `scale(2.4)`, opacity .8 to 0, 1.2s), and the burst of 18 hearts is followed 280ms later by a second, wider wave of 10 smaller hearts.
- For 2s the background glows warmer: a class on `.bg` raises glow 1 to `opacity:.62` and eases back.
- Haptic: `navigator.vibrate?.([20,50,20])`.

## 13. Section 6 — finale

Full height, `padding:110px 0 100px`.

- A `<canvas>` covering the section (`z-index:1`, `opacity:.95`, `pointer-events:none`) for fireworks.
- A floating-hearts layer (12 hearts).
- Content stack (`z-index:3`), all revealing on scroll:
  - **2027** — Norsal 700, `direction:ltr`, `clamp(4.4rem,25vw,12.5rem)`, `line-height:.94`, gradient `linear-gradient(178deg,#fff1cf 0%,#f4d9a6 38%,#e3b0a0 68%,#c98a6b 100%)` clipped to the text, two stacked drop shadows (`0 0 26px rgba(244,217,166,.5)`, `0 0 70px rgba(201,138,107,.35)`).
  - **كل سنة وإنتي معايا يا وفاء ❤️** — Amira Typo.
  - **يا رب 2027 تكون سنة حلوة علينا، ونفضل دايماً في حياة بعض.** — `--ink-2`, max-width `24em`.
  - Ornament.
  - **بحبك.. وكل سنة وإنتي حبيبتي ❤️** — Norsal 700, `--rose-2`, `text-shadow:0 0 34px rgba(227,105,127,.4)`.
  - A ghost button: **نعيدها من الأول**

### Fireworks engine

Hand-written canvas 2D, no library. Device pixel ratio capped at 2; canvas resized to the section. Composite `lighter`. Rockets launch from just below the bottom edge at a random x between 12% and 88% of the width, with a small sideways velocity and an upward velocity of 55–78% of the height, exploding at 10–34% height. Each explosion: 72–114 particles in a full circle with a little jitter, speed 42–108% of a 130–290px power, each with a short trail (last 10 points), a life of 1.05–2.25s, a width of 1.1–2.3px, and a colour from the palette (24% chance of a pale accent `#fff3e4` instead). Particles get gravity `82px/s²`, horizontal drag `0.85`, vertical drag `0.3`, and fade as they age. Each explosion also pushes a soft radial glow that fades over 0.55s. New rockets launch every 700–1500ms, with a 35% chance of a second one 220ms later. Start with two explosions already in the air when the section becomes visible. Run only while the section is at least 15% on screen; stop and clear below 4%; stop when the tab is hidden and restart when it returns if the section is still in view.

### Replay

Resets everything and returns to the gate: stop fireworks, hide the surprise paragraph, re-arm the heart hint, close any lightbox, reset the gate (attempts to 0, clear the joke line, clear both buttons' transforms and shadows), remove `in` from all reveals, remove `entered`, remove `opened`, scroll to top (twice, with 60ms between), restore the intro, and re-observe the reveal elements after 160ms.

### Finale enhancements [ENHANCE]

- **The numerals roll over:** build the big year from four `<span class="dg">` digit columns (`overflow:hidden`, one line high, `direction:ltr`). When the finale first becomes visible it reads **2026** and the last digit rolls up to **7** (vertical slide, 900ms, `--ease-back`, after a 500ms delay) with a soft flash of the glow. Apply the gold gradient to each digit span, not to the container, so the clipped text survives the transform. Keep `aria-label="2027"` on the group and `aria-hidden="true"` on the digit spans. If the roll renders wrongly in some browser, crossfade the last digit instead. Reduced motion: show **2027** immediately.
- **A sheen** crosses the numerals once after the roll (a diagonal 40px highlight moving across in 1.1s).
- **Two new firework shapes**, mixed into the existing engine: 1 in 4 explosions is a **heart** (parametric: x = 16·sin³t, y = 13·cos t − 5·cos 2t − 2·cos 3t − cos 4t, scaled to the burst radius, 90 particles launched outward along the curve, colours `#ff7a9a`, `#e3697f` and `#f4d9a6`), and 1 in 5 is a **willow** (60 slower particles, life 2.4–3.2s, double gravity, gold, long drooping trails). Everything else in the engine stays as specified.
- At the moment of each explosion, brighten the finale backdrop with a quick radial flash (opacity 0 to .18 to 0, 380ms, in the colour of the burst): one overlay element, transform and opacity only.
- Lite mode halves particle counts (36–57 per burst) and drops the willow.
- **Replay also:** closes the midnight overlay without re-arming it, removes any lantern still in flight, closes the envelope again (seal beating, letter hidden), resets the finale digits to 2026 and the days counter to 0, and closes the gallery.

## 13b. The midnight moment [ENHANCE]

If the countdown reaches zero while the page is open, the site celebrates by itself, once per page load. (If the page was opened after midnight, it never fires. If the gate or the intro is still on screen at zero, wait until she is past them.)

- A fixed overlay, `z-index:70` (above the content, below the lightbox), background `rgba(11,3,6,.82)` fading in over .8s, holding a full-screen fireworks canvas that reuses the finale's engine at about 1.6× the launch frequency (a rocket every 350–700ms), and, centred, the big **2027** numerals (same gradient, same roll from 2026) with **كل سنة وإنتي معايا يا وفاء ❤️** under them in Amira Typo. No other text.
- It stays for 11s, then fades out over 1.2s, or closes earlier on a tap. The song keeps playing. Vibrate `navigator.vibrate?.([30,60,30,60,120])`.
- After it closes, the hero strip already says **2027 بدأت**.
- Reduced motion: a static card with the numerals and the line, no fireworks; it closes on a tap or after 11s.
- For my testing: opening the site with `?now=2026-12-31T23:59:50+02:00` in the URL must make the whole thing play about ten seconds after she passes the intro.
## 14. Photos

Nine real photos of the couple, one of which is used twice (hero backdrop and letter polaroid). I am attaching them to this prompt, numbered 1–9 in the order of the attachments, and I will also add them to the project myself as static files: `public/photos/photo-01.jpg` … `photo-09.jpg`. Reference them through the `PHOTOS` object in `src/config.ts` (below), using `asset()`. If the attached images are available to you as files and you can write binary files into the project, copy them into `public/photos/` under those exact names; if you cannot, keep the paths, show the placeholder tiles, and say so in your reply. Never embed them as base64 and never substitute stock images.

**Use the attached photos to make decisions.** Look at each one and set its `pos` (the `object-position`, e.g. `'50% 28%'`) so faces are never cropped out by the fixed aspect ratios; judge how photo 1 should be cropped to work as a dim full-bleed hero backdrop; and flag in your final note any photo that looks too small, too dark or the wrong orientation for its slot.

Every `<img>` gets `width` and `height` attributes and an `aspect-ratio` in CSS (hero: natural, letter polaroid 3/4, feature 1/1, timeline 4/5), `object-fit:cover`, `object-position` from the config, `decoding="async"`, and `loading="lazy"` for everything below the first screen (the hero backdrop is eager). A photo that fails to load gets a styled placeholder tile instead of a broken icon: a burgundy gradient, a faint heart glyph and the slot number, plus a `console.warn` with the file name. The page must never collapse or jump because a photo is missing or slow.

```ts
// src/config.ts
export const PHOTOS = {
  hero:    { src:'photos/photo-01.jpg', pos:'50% 30%' },   // same file as the letter photo
  letter:  { src:'photos/photo-01.jpg', pos:'50% 30%' },
  feature: { src:'photos/photo-02.jpg', pos:'50% 35%' },
  t1: { src:'photos/photo-03.jpg', pos:'50% 35%' },
  t2: { src:'photos/photo-04.jpg', pos:'50% 35%' },
  t3: { src:'photos/photo-05.jpg', pos:'50% 35%' },
  t4: { src:'photos/photo-06.jpg', pos:'50% 35%' },
  t5: { src:'photos/photo-07.jpg', pos:'50% 35%' },
  t6: { src:'photos/photo-08.jpg', pos:'50% 35%' },
  t7: { src:'photos/photo-09.jpg', pos:'50% 35%' },
};
```

Adjust each `pos` after looking at the photo. Alt text and captions stay exactly as in the table. Placement:

| # | Where | File | Export size (px) | `alt` | Lightbox caption |
|---|---|---|---|---|---|
| 1 | Hero backdrop (full-bleed, `aria-hidden`) | `photos/photo-01.jpg` | 560×720 | empty | — |
| 2 | Letter polaroid | `photos/photo-01.jpg` | 660×880 | صورة لوفاء وإسلام | وفاء وإسلام |
| 3 | Memories feature | `photos/photo-02.jpg` | 860×860 (square) | صورة وفاء | الملكة |
| 4 | Timeline 1 | `photos/photo-03.jpg` | 760×950 | وفاء وإسلام في الأتوبيس | في الطريق |
| 5 | Timeline 2 | `photos/photo-04.jpg` | 760×950 | وفاء وإسلام على البحر | يوم البحر |
| 6 | Timeline 3 | `photos/photo-05.jpg` | 760×950 | صورة لوفاء | ضحكتك |
| 7 | Timeline 4 | `photos/photo-06.jpg` | 760×950 | وفاء وإسلام في حفلة | الفرح |
| 8 | Timeline 5 | `photos/photo-07.jpg` | 760×950 | وفاء وإسلام | قربك |
| 9 | Timeline 6 | `photos/photo-08.jpg` | 760×950 | صورة لوفاء | اللحظة دي |
| 10 | Timeline 7 | `photos/photo-09.jpg` | 760×950 | وفاء وإسلام بالليل | كل ليلة |

Photo #1 is the same photograph as #2, cropped wider for the backdrop.

### The photo frame (used for all of them)

Every photo sits in a `.frame`: a `<button>` with `padding:7px 7px 0`, `border-radius:6px`, background `linear-gradient(160deg,#f8eee6,#e6d4c6)` (a cream polaroid), a deep shadow, `cursor:zoom-in`, and an inner inset shadow over the image so it reads as a print. Inside, the `<img>` is `width:100%`, `border-radius:3px`, background `#2a0f18`. On hover the shadow deepens and a 1px rose-gold edge appears. The letter photo uses `padding:7px` and a `6px` radius; the feature photo uses `8px` and `9px`.

### Lightbox

A fixed overlay, `z-index:80`, `rgba(6,2,4,.92)` with a 10px backdrop blur, fading in over .5s. It holds the enlarged image (max `74vh` tall, `border-radius:8px`, scaling from `.96` to `1`) and the caption from the button's `data-cap`. Close button: a 42px circle top-right with `✕`, offset for safe areas. It closes on the ✕, on a click on the backdrop, and on `Escape`. Opening locks body scroll and moves focus to the close button; closing returns focus to the photo that was clicked. Every `.frame` is a `[data-photo]` button that opens the lightbox with its own image and caption.

### Gallery mode [ENHANCE]

The lightbox becomes a gallery of the nine distinct photos (the hero backdrop is not part of it), in page order.

- **Prev / next:** two 42px glass round buttons at the vertical middle, 10px from the edges (24px on desktop), with `aria-label` **الصورة اللي قبلها** and **الصورة اللي بعدها**. In RTL, "next" is on the **left**. Keyboard: `ArrowLeft` is next, `ArrowRight` is previous, `Escape` closes.
- **Counter:** above the caption, `3 / 9`, `direction:ltr`, `.78rem`, muted.
- **Swipe:** a pointer-event drag on the image area (`touch-action:none` there). The image follows the finger horizontally and snaps to the next or previous photo past 48px or on a fast flick, with a 320ms slide-and-crossfade. Dragging down more than 90px closes the lightbox, with the backdrop fading as you drag.
- Preload the two neighbouring images when one opens. Opening, closing and focus behaviour stay as specified above, except that on close, focus returns to the frame of the photo that was **last shown**.
- Reduced motion: no slide, an instant swap.

## 15. Ambient hearts and the progress bar

- Floating hearts: three layers (hero 10, finale 12, gate 9; multiply by 0.7 on screens narrower than 420px). Each heart is a `<b>` containing the same heart SVG path (`M16 27.6S3 19 3 11A8 8 0 0 1 16 5.9 8 8 0 0 1 29 11c0 8-13 16.6-13 16.6z`), size 8–17px, duration 15–27s, a negative delay so they are already mid-flight on load, a horizontal drift of ±34px, a rotation of ±26°, opacity .3–.62, positioned at a random 2–96% from the right edge. 32% of them are gold `rgba(244,217,166,.55)`, the rest rose `rgba(227,105,127,.5)`. They rise from below the fold to `-108vh` and fade in at 12% and out at 78%.
- Click hearts: once the gate is passed, tapping anywhere that is not a button, link, canvas, the intro, the lightbox or the gate pops a heart at the pointer: 2.6s, rising 170px, fading, random gold or rose, at most 26 on screen at once.
- Progress bar: 2px tall at the very top, a gradient from transparent to `--rose` to `--rose-2` with a rose glow, width driven by scroll position on `requestAnimationFrame`, `transform-origin:right center` so it grows from the right in RTL.
- Burst helper used by the gate, intro, surprise and the heart button: spawn N hearts 55ms apart around a point, each with random offset ±30/±24px, size 11–20px, and a given spread.

### Cursor glow and efficiency [ENHANCE]

- **Cursor glow** (only when `(pointer:fine)`): a 240px circle, `radial-gradient(circle,rgba(227,168,147,.12),transparent 65%)`, `mix-blend-mode:screen`, following the pointer with a lerp of .12 on the shared rAF loop (transform only). Hidden over the gate and the lightbox, off in lite mode.
- Hearts must stay cheap: define the heart once as an inline `<symbol id="h">` and draw every heart with `<svg><use href="#h"/></svg>`; recycle burst hearts and click hearts from a pool instead of creating and removing nodes.
- The scroll-progress bar and every scroll-linked value come from one `scroll` listener (`{passive:true}`) that only records `scrollY`; all writes happen in the rAF loop.

## 16. The song

The song is **"Mahmoud El Esseily – Kol Sana"**, taken from `CONFIG.SONG_URL` (currently `https://youtu.be/wNut8QshEx0`). Parse the 11-character video id from any of `youtu.be/ID`, `youtube.com/watch?v=ID`, `/shorts/ID`, `/embed/ID` or a bare id, and call it `SONG_ID` below. It must start on the tap that passes the gate, with sound, and recover gracefully if the browser refuses.

- Use the YouTube IFrame Player API. Load `https://www.youtube.com/iframe_api` lazily, on that first tap, and build the player into the hidden 200×112 host at the bottom-right.
- Player options: `videoId: SONG_ID`, `playerVars: {autoplay:1, mute:0, controls:0, disablekb:1, fs:0, modestbranding:1, playsinline:1, rel:0, loop:1, playlist: SONG_ID, iv_load_policy:3}`. Volume 55, unmuted. On `onReady`, set the volume and unmute, and play if a play was already wanted.
- Looping: on state `0` (ended) seek to 0 and play again.
- Because browsers may refuse sound on autoplay, poll `getPlayerState()` every 800ms for up to 9 tries: at try 3, if the state is unstarted/buffering/cued, mute the player and play (muted autoplay is always allowed), then after it reports playing, unmute and restore volume 55 and re-check 900ms later — if it went quiet, show the hint "الأغنية شغالة بس من غير صوت - دوسي على علامة ♪ عشان تسمعيها" for 9 seconds. At try 5, if it is still not playing, call `playVideo()` again. At try 9, mark the button `is-blocked` and show "دوسي على علامة ♪ عشان الأغنية تشتغل" until she taps, and arm a one-shot retry on the next `pointerdown`/`touchstart`/`keydown` anywhere except the music button itself.
- Errors: on player error show "مش قادر أشغّل الأغنية دلوقتي - يمكن النت قطع" for 9s; if the API script fails to load show "الأغنية محتاجة إنترنت عشان تشتغل" for 9s.
- The control: a 40px glass circle pinned bottom-left (`calc(16px + safe-area)`), showing a ♪ icon when idle and three animated equalizer bars when playing; `aria-pressed` and `aria-label` switch between "تشغيل الأغنية" and "إيقاف الأغنية"; it fades in 1.1s after the site opens; tapping toggles pause/play. A hint bubble sits 66px above it, right-aligned, dark, 76vw max width.
- The song needs a connection; everything else must work without one. Say so in your report.

### Song enhancements [ENHANCE]

- **Fades:** when sound starts, ramp the volume from 0 to `CONFIG.SONG_VOLUME` over 2.5s (set it every 100ms); pausing fades out over 400ms, resuming fades in over 600ms. Never leave the volume at 0 if a fade is interrupted.
- **Embed refused or no referrer:** on error codes 101, 150 or 153, or when `location.protocol` is `file:`, show the hint bubble with a link **افتحي الأغنية على يوتيوب** (it opens `CONFIG.SONG_URL` in a new tab with `rel="noopener"`) and keep the music button in its `is-blocked` look. Add `origin: location.origin` to `playerVars` only when the protocol is `http:` or `https:`, together with `enablejsapi:1`.
- Everything else on the page keeps working with no song.

- **React:** one module-level player singleton behind `useSong` (React rule 4 in §0); `MusicButton` reads its state from the hook.

## 17. Motion, reduced motion, and mobile behaviour

- Reveal on scroll: every `[data-reveal]` starts at `opacity:0; translateY(20px)` and becomes visible over 1.15s with `transition-delay: calc(var(--i,0) * 110ms)` when an `IntersectionObserver` (`rootMargin:'0px 0px -8% 0px'`, `threshold:0.1`) sees 10% of it. `[data-reveal="blur"]` also starts at `blur(7px)`. Unobserve after revealing. If `IntersectionObserver` is missing, reveal everything immediately.
- `prefers-reduced-motion: reduce`: kill all animation and transition durations, force every reveal visible with no transform or blur, hide the floating hearts, stop the background glows, disable smooth scrolling, and skip heart bursts and fireworks entirely. The gate button still dodges, instantly. `index.html` also carries a `<noscript>` message (§20).
- Responsive: single column everywhere on phones; at ≥600px two wish cards per row and slightly wider padding; at ≥900px two-column timeline, larger type, 780px column; at ≥1200px the name and finale line grow a little. Below 360px, drop the intro title to 1.6rem, the name to 2.85rem and card padding to `22px 18px 24px`.
- Use `svh` units for full-height sections so mobile browser chrome does not clip them. Respect safe areas with `env(safe-area-inset-*)` on the music button, the hint and the lightbox close button.

### Motion system [ENHANCE]

- **Easing and time:** micro-interactions 200–400ms; reveals 900–1300ms; set pieces (envelope, heart tap, midnight moment, digit roll) 1.6–2.4s. The easing tokens are in §2.
- **Choreography:** one hero motion per screen; secondary elements follow 90–140ms apart; never start more than three distinct non-ambient animations in the same instant.
- **Class-driven:** JS toggles classes (`in`, `is-open`, `leaving` …) and CSS does the animating. JS animates only what CSS cannot: canvases, counters, and scroll- or pointer-linked values.
- **Visibility gating:** each continuous effect (ambient canvas, fireworks, parallax, cursor glow, timeline fill) runs only while its element is near the viewport and the tab is visible.

### Lite mode [ENHANCE]

Add a `lite` class on `<html>` when `navigator.hardwareConcurrency<=4`, or `navigator.deviceMemory<=3`, or `navigator.connection?.saveData` is true, **or** when a frame governor sees an average frame time above 24ms across 60 consecutive frames (check once after the first 4 seconds and once more after 15s; never flip back). In lite mode: 24 stars and no shooting star, dust off, firework particles halved, parallax, tilt, cursor glow and the sheen off, floating hearts ×0.5, canvas DPR capped at 1.5. The look and every piece of copy stay identical.

### Reduced motion, extended [ENHANCE]

On top of the rules above: no envelope animation (the letter is simply open), no word-by-word reveals, no lantern flight, no parallax or tilt, no cursor glow, no countdown digit animation, no digit roll, a static ambient frame, and the midnight moment as a static card.

## 18. Not your job (I do these myself)

Do not publish or deploy the site, generate a QR code, download fonts, or add the photo and font files (unless you can copy the attached photos, see §14). I will add them to `public/`, deploy the finished site over HTTPS, and make the QR code from its URL.

## 19. Definition of done

At the end of every phase, re-read the code you touched against the items that concern it and fix whatever does not match. In your reply, say which items you could not verify by reading alone.

- `npm run build` passes with no TypeScript errors; the preview has no console errors and no React warnings (StrictMode included); no dependency beyond React, React DOM, `motion`, Tailwind and the Vite toolchain. The site still renders with `public/photos` and `public/fonts` empty (fallback fonts, placeholder photos).
- Locked copy: every Arabic string in §6–§13 is character for character as written, nothing truncated, correct RTL, numbers and Latin text LTR. The only added Arabic is the list in §20. All of it lives in `src/text.ts`.
- Gate: Galaxy question, the gold button grows as she tries, the other button can never be pressed by mouse, touch or keyboard, jokes never repeat back to back, nothing scrolls behind it.
- Passing the gate fades into the intro, the intro into the hero, and the song starts on the gate tap (or shows the recovery hint).
- The hero countdown ticks every second, drops the days cell under 24 hours, shows **2027 بدأت** after the target without ever showing negatives, and `?now=` works.
- The envelope opens by tap and by itself; the letter then reveals word by word.
- The timeline line fills with scroll and the diamonds light in order; photos "develop" on first reveal.
- Her wish: submit is disabled under 3 characters, the lantern rises, the thank-you appears, the WhatsApp link is correct with and without a number, the wish survives a reload, and a storage failure does not break the page.
- Every photo opens in the gallery lightbox with its caption, counter, prev/next, swipe, ✕, backdrop and Escape, and focus returns to the last photo shown.
- Fireworks (including hearts and willows) run only while the finale is in view; the digits roll from 2026 to 2027; the midnight moment plays once, and only when the clock crosses zero while the page is open.
- Replay returns to the gate with everything reset except her saved wish; the song keeps playing.
- Reduced motion and lite mode behave as §17 says.
- The layout holds at 360px, 390px and 1440px; no horizontal scroll at any size; the textarea does not trigger iOS zoom.

## 20. The only new Arabic you may add [ENHANCE]

Put every string below in `src/text.ts` (the exported `TEXT` object) and read it from there, so I can edit them all in one place. Everything else on the page stays exactly as written in the sections above.

| Key | Text | Where |
|---|---|---|
| countdownLabel | باقي على 2027 | hero countdown |
| unitDay / unitHour / unitMin / unitSec | يوم / ساعة / دقيقة / ثانية | countdown cells |
| countdownAria | باقي {d} يوم و {h} ساعة | countdown `aria-label` |
| yearStarted | 2027 بدأت | hero, after midnight |
| sealHint | دوسي على الختم | envelope |
| togetherBefore / togetherAfter | بقالنا / يوم سوا | days-together pill |
| wishKicker | أمنيتك إنتي | her wish |
| wishTitle | وإنتي.. نفسك في إيه في 2027؟ | her wish |
| wishLede | اكتبي أمنيتك، وأنا هسمعها. | her wish |
| wishPlaceholder | اكتبي هنا... | textarea |
| wishAria | أمنيتك لـ2027 | textarea `aria-label` |
| wishSubmit | طلعي الأمنية | button |
| wishThanks | أمنيتك طلعت للسما.. وهنحققها سوا إن شاء الله. | after submit |
| wishSend | ابعتيها لإسلام | button |
| wishWhatsappPrefix | أمنيتي لـ2027: (with a space after the colon) | start of the WhatsApp message |
| wishAgain | اكتبي أمنية تانية | button |
| songLink | افتحي الأغنية على يوتيوب | hint link |
| galleryPrev / galleryNext | الصورة اللي قبلها / الصورة اللي بعدها | lightbox buttons |
| noscript | الموقع ده محتاج جافاسكريبت عشان يشتغل. | `<noscript>` message in `index.html` |
