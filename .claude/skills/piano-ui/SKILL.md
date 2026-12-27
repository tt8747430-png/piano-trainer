---
name: piano-ui
description: >-
  Piano Trainer's own UI rules: load before any UI, motion or design skill (emil-design-eng, improve-animations, apple-design,
  impeccable…), since its overrides win. Curves, durations, radii, shadows, press effects, targets, Undo vs confirm,
  the shadcn kit, and which upstream skill fits which job.
---

# Piano UI

The app's own UI rules. Upstream UI skills are auto-updated and generic; this skill is the project's, and where the two
differ, **this one wins**. Load the upstream skill for its method (the routing table below), then read its rules through
the overrides here. Owner rulings recorded in `piano-way` stand over both.

The design tokens live in `packages/tokens/tokens.json`: the palette, Day, Night, high contrast, and the theme (radii,
z-index, tracking, type sizes, fonts, `--ease-out`). `npm run tokens` writes `tokens.css` from it, and the canvas kit
reads the same file; never edit `tokens.css` by hand. `theme.css` maps tokens to Tailwind and holds the rest
(`duration-quick`/`duration-move`, focus, reduced motion, selection). Read the token there; never restate a value in
a component.

## Overrides

### The kit

- shadcn (`components.json`, style `base-nova`) in `packages/ui/src/primitives`, every reusable part in `packages/ui`
  (`@piano/ui`; the music parts in `@piano/ui/music`; each `index.ts` lists them). Use what is installed before anything an upstream skill recommends: toasts are `say`
  (`packages/ui/src/say.ts`), not Sonner; the theme is `ThemeProvider` and the settings store, not next-themes (Vite,
  not Next.js); saved state is `createSavedStore` (`src/shared/lib/saved-store.ts`); classes go through `cn`; drag and
  drop is dnd kit; JS motion is `motion`; icons are Lucide plus `packages/ui/src/icons`.
- A polish fix stays in Tailwind and the tokens: never a second styling system, never a raw value where a token exists.
- New dependencies at the latest stable version.

### Motion: the curve and the durations

- One curve, `--ease-out` `cubic-bezier(0.22, 1, 0.36, 1)` (`theme.css`; Tailwind's `ease-out` class resolves to it),
  for enters and exits. Never `ease-in`. Upstream curves (`cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out`,
  `--ease-drawer`) are not this app's tokens; a plan uses `--ease-out` instead of adding one.
- Sheets (the drawer) rise on the iOS sheet curve, about 450ms, and follow the finger.
- No springs on taps, presses or state changes: they use the curve above. A gesture's release (a swipe row, a sheet,
  anything dragged) settles on a spring that carries the finger's velocity, as `SwipeRow`'s `SETTLE_SPRING` does.
  Upstream "springs for everything touchable" applies only to that release.
- Durations: colour 200ms, keys 80ms; dialog from 0.98 in 200ms, popover, menu or select from 0.97 in
  200ms, each closing in 150ms; tooltip from 0.98 in 120ms, closing in 100ms; toast 500ms in rising 16px, 200ms out
  falling 8px, staying 6 s and paused under the pointer. Exits are shorter and smaller than enters. The code currently
  differs: see **Open drift** below.
- Nothing starts below 0.95, never `scale(0)`. A popover grows from its trigger (`origin-(--transform-origin)`), a
  dialog from the centre.
- Transitions, not keyframes, for state that can change mid-way.

### Motion: what may move

- Only `transform` and `opacity`. Never `transition: all`, never `width`, `height`, `clip-path`, `filter` or blur.
  Upstream recipes that animate these (accordion height, blur crossfade, clip-path reveals) are replaced by a
  crossfade or a transform.
- `will-change` only on what is animating now (upstream apple-design's "where motion is imminent" yields).
- **Motion confirms an act, or it is not drawn.** Allowed: a menu growing from its trigger, a sheet rising, a toast
  arriving, a check after Save, keys lighting as they sound. Not drawn: motion on load or first render, stagger,
  motion on scroll (except a large title folding into the bar as the page scrolls, as iOS does), anything looping on its own off the music. Strips and diagrams move with the music; the page
  does not.
- Frequency: things done tens of times a day (chips, list rows, keys, shortcuts) do not animate, they change.
  Upstream "reduce" for that tier is "delete" here.
- Reduced motion: every transition and animation is instant app-wide (`theme.css`, `prefers-reduced-motion` block),
  and motion is never the only sign of a change. Upstream "gentler, not zero" does not apply.

### Press, hover and feedback

- Buttons and chips change colour alone and never move when pressed. Only the floating actions keep their press,
  `active:scale-96` (`FloatingActions.tsx`, `FloatingPieces.tsx`). Upstream 0.97 and "always 0.96" both yield.
- Hover is the lighter muted fill (`hover:bg-muted`), pointer-only (the `hover` variant in `theme.css`), and never
  moves a button. The floating shadow does not deepen under a pointer.
- A press shows at once; a spinner only for a longer wait; nothing that is on the device shows a loading state.

### Radii

- Corners come only from the `--radius-*` scale in `theme.css` (`rounded-control`, `-card`, `-menu`, `-sheet`,
  `-thumb`, `-tile`, `-mark`, `-pill`, and the keys' own). Tailwind's `rounded-sm`…`rounded-4xl` are remapped onto it;
  never an arbitrary radius.
- Nested corners are concentric: the inner corner is the step nearest the outer radius less the inset, never a new
  value.

### Surfaces and shadows

- A card separates by its lighter paper and a 1px soft line, never a shadow. Shadows belong to what floats, and only
  as the `elevation-*` tokens (`tokens.css`), never Tailwind's `shadow-sm/md/lg`. No card in a card.
- Glass (`glass`, `glass-menu`, `glass-honey` utilities in `theme.css`) goes only on what floats over moving content:
  bars, the tab bar, floating actions, the floating keyboard's frame. Never on a card, row, cover or a sheet's body.
  The phone's page bar is one full-width bar: plain paper at
  rest, frosted with a hairline once content passes under it, its buttons flat inside it. Blur never animates.
- One honey (accent) control per screen; chosen states shown in neutrals. Grey first; the accent for data and what is
  switched on. No gradients, glow or trend textures (metal, neumorphism, parallax, particles, mascots).
- The z-index scale is the `--z-index-*` tokens (`z-under-dock`, `z-dock`, `z-bar`, `z-layer`, `z-toast`); no
  arbitrary `z-*`.

### Type

- Iowan Old Style 600 (`font-display`) for titles and chord symbols, Instrument Sans (`font-sans`) for the rest; never
  the system font as the face.
- Large titles tighten `tracking-title` (-0.01em), a tempo's figures `tracking-figures` (-0.03em). Upstream baseline's
  "never change letter-spacing" yields.
- `tabular-nums` on every value that changes in place; counts through ICU plural rules in en and ru.

### Targets and focus

- 44px targets (`h-11`, `size-11`, `min-h-11`); 40px at least only in a dense laptop row; an icon-only button is 44px
  with a 20px icon.
- Focus is one outline from `theme.css` (3px `--ring`, 2px off); never restated in a component. Tab walking must
  never cut it: see `references/craft-details.md`, Tab walks every style.

### Undo, not confirm

- A loss that can be undone happens at once with Undo in its `say` toast. Only a loss that cannot, or that reaches other
  people, asks first through `ConfirmDialog`. Upstream "AlertDialog for every destructive act" and hold-to-delete do
  not apply.

### The installed app

- The installed app locks zoom (`#standalone-boot` in `index.html`); a browser tab keeps zoom. Upstream mobile-native's
  "never disable zoom" yields to this.
- Text is unselectable outside fields (inputs, textareas, `contenteditable`), set in `theme.css`: an app, not a document.
- `index.html` owns the viewport (`viewport-fit=cover`, `interactive-widget=resizes-visual`); `theme.css` owns tap
  highlight, `touch-action` and `::selection`; `ThemeProvider` owns `theme-color`. Change them there.
- `dvh`, never `vh`/`h-screen`; fixed bars add the safe-area insets.

### Working style

- Upstream skills' scripted openings ("Initial Response") are skipped: they are read for their rules. Invoked with no
  question, answer the question that comes.
- Review output is one table per finding group: Severity, Location (`file:line`), Before, After, Why. The checklists
  live in `design-review`.
- In a loop, follow the `work-loop` skill.

## Open drift (code differs from the rules above)

Listed so nobody churns either side by guesswork; the owner decides, then this list and the code are brought together.

- Layer durations: every primitive opens and closes in `duration-quick` (150ms) from `zoom-in-[0.96]`
  (`dialog`, `popover`, `tooltip`, `dropdown-menu`, `alert-dialog`); colour transitions are 150ms too.
- Toast enters 220ms from 12px and animates `height` (`primitives/toast.tsx:22`), and uses `shadow-lg` (`:20`).
- `dial-card` staggers rows 40–130ms and grows from 0.9 (`theme.css:829-856`).
- Glass is `blur(24px) saturate(1.8)` with a `--border` ring (`theme.css:791`); the older ruling said 20px, 1.6, 7% ink.
- Raw CSS `ease-out` keyword, not the token, on the tab bar (`theme.css:648`) and keys morph (`theme.css:1009-1018`).
- Extra curves: `SwipeRow.tsx:277` (overshoot, and transitions `filter`), `drawer.tsx:137`.
- Tailwind shadows: `RowGroups.tsx:178`, `SheetPage.tsx:30`, `SheetPill.tsx:17`.
- Press scale off the floating actions: `SongCover.tsx:25` (`active:scale-[0.98]`); `FloatingActions.tsx:111`
  transitions `filter`.

## Which upstream skill for which job

Load the skill for its method; these overrides still win.

| Job                                                                                  | Load                                                                                             |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Should it animate, and the overall feel of a component                               | `emil-design-eng`                                                                                |
| Build one animation                                                                  | `emil-design-eng` (and `animation-vocabulary` to name an effect)                                 |
| Several elements moving together                                                     | `choreograph` (no stagger here: see Overrides)                                                   |
| Jank, dropped frames, which property to animate                                      | `improve-animations` (PERFORMANCE.md)                                                            |
| Find what could animate / audit and plan motion / cut motion / review motion code    | `improve-animations` (FIND, AUDIT, REMOVE, REVIEW)                                               |
| Gestures, drag, sheets, materials, reduced motion                                    | `apple-design`                                                                                   |
| Polish details: radii, borders, optical alignment, icons, typography                 | `make-interfaces-feel-better`                                                                    |
| Feels like a website on a phone; PWA, safe areas, inputs                             | `mobile-native`                                                                                  |
| Stress-test with worst-case data                                                     | `break-ui`                                                                                       |
| Choose a frontend library                                                            | `pick-ui-library` (what is installed wins)                                                       |
| Add or fix a kit component                                                           | `shadcn`                                                                                         |
| Design or redesign a screen, critique, audit                                         | `impeccable`, with `no-ai-design-slop`; Mobbin references through `redesign-screen` and `search` |
| HTML/CSS or client JS platform patterns (dialogs, popovers, view transitions, forms) | `modern-web-guidance`, always first                                                              |
| Review a screen or diff against these rules                                          | `design-review`                                                                                  |

## References

- [references/craft-details.md](references/craft-details.md): the owner's details that compound, motion rationale,
  the Linear lessons, the owner's numbered instructions (bars, glass, motion, widths, states, tokens, Tab walking),
  dated. Read before any screen.
- [references/ui-and-mockups.md](references/ui-and-mockups.md): how a screen is built (examples first, four phases),
  rules for every screen (actions, layout, words, the score), and how a mockup is drawn and asked. Read before building
  a screen or drawing a question for the owner.
- [references/baseline.md](references/baseline.md): ibelick's fast deslop baseline with the in-repo notes. Use for a
  quick cleanup pass on a file.
- [references/accessibility.md](references/accessibility.md): ibelick's accessibility audit rules with the in-repo
  notes. Use when adding controls, forms or dialogs, or auditing a file.
