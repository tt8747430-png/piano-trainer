# Animation Standards Reference

The precise values, curves, and rules behind the review. Cite these in findings instead of approximating. Distilled from Emil Kowalski's design engineering philosophy.

This is the one copy of the shared tables (frequency, easing, curves, duration, springs, reduced motion) for every job in this skill: [build.md](build.md), [find-opportunities.md](find-opportunities.md), [audit-catalog.md](audit-catalog.md) and [review.md](review.md) link here. Where piano-trainer's own rules differ, they win: see [SKILL.md](../motion.md#where-piano-trainers-rules-win).

## Should it animate? (frequency table)

| Frequency | Decision |
| --- | --- |
| 100+ times/day (keyboard shortcuts, command palette toggle) | No animation. Ever. |
| Tens of times/day (hover effects, list navigation) | Remove or drastically reduce |
| Occasional (modals, drawers, toasts) | Standard animation |
| Rare / first-time (onboarding, feedback, celebrations) | Can add delight |

> **piano-trainer:** things done tens of times a day (chips, list rows, keys, shortcuts) do not animate, they change (`craft-details.md`, Motion); the "Tens of times/day" row is stricter here.

**Never animate keyboard-initiated actions** — they repeat hundreds of times daily; animation makes them feel slow and disconnected. (Raycast has no open/close animation — correct for something used hundreds of times a day.)

Valid purposes for motion: spatial consistency, state indication, explanation, feedback, preventing jarring change. "It looks cool" on a frequently-seen element is not valid.

## Easing

Decision order:
- Entering or exiting → **`ease-out`** (starts fast, feels responsive)
- Moving / morphing on screen → **`ease-in-out`**
- Hover / color change → **`ease`**
- Constant motion (marquee, progress) → **`linear`**
- Default → **`ease-out`**

**Never `ease-in` on UI.** It starts slow, delaying the exact moment the user is watching. `ease-out` at 200ms *feels* faster than `ease-in` at 200ms.

Built-in CSS easings are too weak. Use strong custom curves:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);        /* strong ease-out for UI */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);    /* strong ease-in-out for on-screen movement */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);     /* iOS-like drawer curve (Ionic) */
```

> **piano-trainer:** the app has one curve, `--ease-out: cubic-bezier(0.22, 1, 0.36, 1)` in `src/styles/theme.css`, for enters and exits; sheets rise on the iOS sheet curve. Use those tokens, not the values above (`DESIGN.md`, Motion).

Find curves at [easing.dev](https://easing.dev/) or [easings.co](https://easings.co/) — don't hand-roll from scratch.

## Duration

| Element | Duration |
| --- | --- |
| Button press feedback | 100–160ms |
| Tooltips, small popovers | 125–200ms |
| Dropdowns, selects | 150–250ms |
| Modals, drawers | 200–500ms |
| Marketing / explanatory | Can be longer |

> **piano-trainer:** the app's measured values win: colour 200ms, keys 80ms; a dialog from 0.98 in 200ms, a popover, menu or select from 0.97 in 200ms, each closing in 150ms; a tooltip from 0.98 in 120ms, closing in 100ms; sheets about 450ms; a toast fades in over 500ms and leaves in 200ms (`DESIGN.md`, Motion).

**Rule: UI animations stay under 300ms.** A 180ms dropdown feels more responsive than a 400ms one. Faster spinners make load feel faster (same actual time). Instant tooltips after the first (skip delay + animation) make a toolbar feel faster.

## Physicality

- **Never `scale(0)`.** Start from `scale(0.9–0.97)` + `opacity: 0`. Nothing in the real world appears from nothing.
- **Origin-aware popovers.** Scale from the trigger, not center:
  ```css
  .popover { transform-origin: var(--transform-origin); } /* Base UI */
  ```
  **Modals are exempt** — they appear centered in the viewport, keep `transform-origin: center`.
- **Button press feedback.** `transform: scale(0.97)` on `:active`, `transition: transform 160ms ease-out`. Subtle (0.95–0.98). Applies to any pressable element.

> **piano-trainer:** nothing starts smaller than 0.95; buttons and chips animate colour alone and never move when pressed, only the floating actions keep their press (`active:scale-96`) (`DESIGN.md`, Motion; `craft-details.md`).

## Springs

Feel natural because they simulate physics; no fixed duration — they settle on parameters. Use for: drag with momentum, "alive" elements (Dynamic Island), interruptible gestures, decorative mouse-tracking.

```js
// Apple-style (easier to reason about) — recommended
{ type: "spring", duration: 0.5, bounce: 0.2 }

// Traditional physics (more control)
{ type: "spring", mass: 1, stiffness: 100, damping: 10 }
```

Keep bounce subtle (0.1–0.3); avoid bounce in most UI — reserve for drag-to-dismiss and playful interactions. Springs maintain velocity when interrupted (keyframes restart from zero), so they're ideal for gestures users may reverse mid-motion.

Mouse interactions: interpolate with `useSpring` rather than tying value directly to mouse position (direct = artificial, no momentum). Only do this when the motion is decorative.

> **piano-trainer:** springs for everything touchable do not apply; the one curve does, and sheets follow the finger (`craft-details.md`, Where the app's own rules differ).

## Interruptibility

CSS **transitions** can be interrupted and retargeted mid-animation; **keyframes** restart from zero. For anything triggered rapidly (toasts being added, toggles), transitions are smoother.

```css
/* Interruptible — good for dynamic UI */
.toast { transition: transform 400ms ease; }

/* Not interruptible — avoid for dynamic UI */
@keyframes slideIn { from { transform: translateY(100%); } to { transform: translateY(0); } }
```

Use `@starting-style` for entry without JS, with the `useEffect` + `data-mounted` legacy fallback: see the Toast recipe in [build-recipes.md](build-recipes.md#toast).

## Asymmetric timing

Slow where the user is deciding, fast where the system responds. The code (release 200ms, press 2s `linear`) is the Hold to confirm recipe in [build-recipes.md](build-recipes.md#hold-to-confirm).

## Performance

- **Only animate `transform` and `opacity`** — they skip layout/paint and run on the GPU. `padding`/`margin`/`height`/`width`/`top`/`left` trigger all three rendering steps.
- **Don't drive child transforms via a CSS variable on the parent** — it recalcs styles for all children. Set `transform` directly on the element.
  ```js
  element.style.setProperty('--swipe-amount', `${d}px`); // bad: recalc on all children
  element.style.transform = `translateY(${d}px)`;        // good: only this element
  ```
- **Motion shorthands are hardware-accelerated from `motion` 14.2.** Before 14.2, `x`/`y`/`scale` run on the main thread via rAF and drop frames under load, so on those versions upgrade or use the full transform string. Layout animations (`layout`, `layoutId`) run on the main thread in every version:
  ```jsx
  <motion.div animate={{ x: 100 }} />                          // motion 14.2+: hardware accelerated
  <motion.div animate={{ transform: "translateX(100px)" }} />  // hardware accelerated in every version
  ```
- **CSS animations beat JS under load** — they run off the main thread; rAF-based animations stutter while the browser loads/scripts/paints. Use CSS for predetermined motion, JS for dynamic/interruptible.
- **WAAPI** gives JS control with CSS performance (hardware-accelerated, interruptible, no library): see [build-recipes.md](build-recipes.md#programmatic-without-a-library) for the code.

> **piano-trainer:** only `transform` and `opacity` move, never `width` or `height`, and never a large blur; `clip-path` and `filter` are not animated here (`DESIGN.md`, Motion; `craft-details.md`).

## Transforms & clip-path

- **`translate` percentages** are relative to the element's own size — `translateY(100%)` moves by the element's height regardless of dimensions (how Sonner/Vaul position toasts/drawers). Prefer over hardcoded px.
- **`scale()` scales children too** (font, icons, content) — a feature for press feedback.
- **3D**: `rotateX/Y` + `transform-style: preserve-3d` for depth/orbit/flip without JS.
- **`clip-path: inset(t r b l)`** is a powerful animation tool: each value eats in from that side. Uses: reveal-on-scroll (`inset(0 0 100% 0)` → `inset(0 0 0 0)`), hold-to-delete overlay, seamless tab color transitions (duplicate + clip the active copy), comparison sliders.

## Gestures & drag

- **Momentum dismissal**: don't require crossing a distance threshold — compute velocity (`Math.abs(distance)/elapsedMs`); dismiss if `> ~0.11`. A flick should be enough.
- **Damping at boundaries, pointer capture, multi-touch protection, friction over hard stops**: the four drag details are in the Drag to dismiss recipe, [build-recipes.md](build-recipes.md#drag-to-dismiss).

## Masking imperfect crossfades

When a crossfade shows two overlapping states despite tuning easing/duration, add subtle `filter: blur(2px)` during the transition to blend them into one perceived transformation: the code and the < 20px limit are in [build-recipes.md](build-recipes.md#masking-a-crossfade-that-wont-settle).

## Stagger

Stagger group entrances; 30–80ms between items. Longer delays feel slow. Stagger is decorative — never block interaction while it plays. The code is the Stagger recipe in [build-recipes.md](build-recipes.md#stagger-a-group-entrance); several elements moving together are [choreograph.md](choreograph.md).

> **piano-trainer:** no enter animation on first render, and no motion on load (`craft-details.md`, Motion and instruction 4).

## Accessibility

```css
@media (prefers-reduced-motion: reduce) {
  .element { animation: fade 0.2s ease; } /* keep opacity/color, drop transform-based motion */
}
@media (hover: hover) and (pointer: fine) {
  .element:hover { transform: scale(1.05); } /* gate hover motion — touch fires false hovers on tap */
}
```

```jsx
const reduce = useReducedMotion();
const closedX = reduce ? 0 : '-100%';
```

Reduced motion means fewer and gentler animations, not zero — keep transitions that aid comprehension, remove movement/position changes.

> **piano-trainer:** under reduced motion every transition and animation is instant, app-wide (`theme.css`), and motion is never the only sign of a change (`DESIGN.md`, Motion; `craft-details.md`). Hover gating stands; the `scale(1.05)` hover is only an example, buttons here do not move.

## Debugging (recommend in reviews when feel is uncertain)

- **Slow motion**: bump duration 2–5× or use DevTools animation inspector (piano-trainer reviews at 10% in the Animations panel, `craft-details.md`). Check colors crossfade cleanly, easing doesn't stop abruptly, `transform-origin` is right, coordinated properties stay in sync.
- **Frame-by-frame**: Chrome DevTools Animations panel reveals timing drift between coordinated properties.
- **Real devices** for gestures (drawers, swipe) — connect a phone, hit the dev server by IP, use Safari remote devtools.
- **Fresh eyes next day** — imperfections invisible during development surface later.

## Cohesion

Match motion to the component's personality: playful can be bouncier; a professional dashboard should be crisp and fast. Sonner feels right partly because easing, duration, design, and even the name are in harmony — slightly slower, `ease` rather than `ease-out`, to feel elegant. Opacity + height in entering/exiting lists is trial and error; there's no formula — adjust until it feels right.
