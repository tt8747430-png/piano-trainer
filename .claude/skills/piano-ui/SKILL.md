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

The tokens live in `packages/tokens/tokens.json`: the palette, Day, Night, high contrast, and the theme (corners,
z-index, tracking, type sizes, fonts, durations, `--ease-out`). `npm run tokens` writes `tokens.css`; never edit it by
hand. `src/styles/theme.css` maps them to Tailwind and holds the utilities (`pressable`, `layer`, `card`, `tile`, `choice`).
The look and its reasons: `piano-data/specs/design-system.md`. Every component and its page: `/docs/design-system`.

## Overrides

### The kit

- Everything reusable is in `packages/ui` (`@piano/ui`), shadcn's primitives in `packages/ui/src/primitives`. Use what
  is there before anything an upstream skill recommends: toasts are `say`, the theme is `ThemeProvider` and the settings
  store (Vite, not Next.js), saved state is `createSavedStore`, classes go through `cn`, drag and drop is dnd kit, JS
  motion is `motion`, icons are Lucide.
- One component per job, with named variants. Before adding one, look for the part that already does it and give it an
  option. Its name says what it does. A new one gets its page on the site in the same change.
- Tailwind and the tokens only: never a raw value where a token exists. New dependencies at the latest stable version.

### Colour

- **Blue makes or completes (New, Save, Next), yellow starts practice or sound (Start, Continue, Retry, Play), green is
  learned, red is wrong.** An action has one colour on every page. Never the same colour for two meanings, and never colour
  as the only sign.
- Roles only (`bg-primary`, `bg-play`, `bg-chosen`…), never a palette step (`p-blue-500`), in a component. A fill goes
  with its own `-foreground`. One `default` button in view.
- Few roles: before adding one, use the role that already has the job. `ink` and `paper` never change with the theme; a
  quiet coloured fill is a `tint-*`. A shadcn part added later gets our roles in place of `accent` and `*-foreground` greys.
- No beige, no cream, no gradient, no glow. A new pair of colours goes into the contrast test
  (`packages/tokens/tokens.test.ts`).

### Press, hover and states

- A solid button goes down like a key: `pressable` with a `lip-*`. This wins over upstream scale-on-press.
- Everything that can be pressed carries `reacts`: one tint of its own ink over whatever fill it has, 8% on hover (a
  pointer only), on the highlighted row of a menu and while its menu is open, 14% when pressed. Never write
  `hover:bg-*` or `active:bg-*`. A part lit by its parent takes `reacts-surface` with `group-hover:reacts-hover`;
  `reacts-not` takes the tint off.
- Chosen has three looks, by what is chosen, each a class in `theme.css` and never written out (`chosen.test.ts`):
  - a control (segment, chip, tile, tool, toggle): `chosen-look`, solid ink with white contents (mid grey on the dark bar and by night), no edge;
  - a row or a place (list, menu, side panel, rail, tab): `chosen-row`, the grey `chosen` fill, with a tick in a list;
  - a card that holds a picture: `chosen-picture`, its contents unchanged and a 2 px ink edge.
    Chosen, on and filled in are neutral, never blue: blue is for the page's one main act (New included) and for links.
    What is playing is yellow (`play`), never one of these.
- Disabled is neutral, with the reason beside it: `reason` alone turns a control off, never `disabled` with it.
  A control is never given `outline-none` with a ring of its own: the one ring comes from `theme.css`. Loading keeps the width. An error has a red edge, an icon and words.
- Focus is one outline from `theme.css`; never restated in a component. It shows only when moving by keyboard, through
  `--focus-ring`; it stands outside the control, where nothing chosen is drawn.

### Motion

- One curve, `ease-out`. `duration-press` (100 ms) for a press, `duration-quick` (150) for switches, menus, tooltips and
  colour, `duration-move` (250) for windows and sheets. Nothing longer, except a gesture and the music. Exits are
  shorter than entrances. Upstream curves and durations yield.
- Only `transform`, `opacity` and colour. Never `transition: all`, sizes, `filter` or blur. Nothing starts below 0.95.
  A menu grows from its trigger, a window from the centre.
- Motion answers an act or shows where something came from. Nothing moves on load, on scroll, or for decoration. What is
  done tens of times a day changes at once. A gesture's release settles on a spring with the finger's velocity.
- Reduced motion is instant app-wide (`theme.css`), and motion is never the only sign of a change.

### Shape and layers

- Spacing: 4, 8, 12, 16, 24, 32, 48 px only (`gap-1 2 3 4 6 8 12`); what each is for is on the site's Layout page.
- Corners: `rounded-inner` 4, `-control` 8, `-menu` 12, `-card` 12, `-window` 16; `-full` only for avatars, switches,
  dots and progress. Nested corners step down.
- Flat. Only `layer` (menus, pickers, what is being dragged) and `window` (dialogs, sheets) have a shadow; each class carries its corner, fill, line and shadow. What stands in the page is a `card` or has a `line-*`. No glass. No card in a card.
- Nothing floats over a page that scrolls: actions are docked to the edge on a phone and sit in the header on a laptop.
- Layers use the `--z-index-*` tokens; no arbitrary `z-*`.

### Type

- Geist 400 for text, 500 for labels, 600 for titles and buttons; Geist Mono for code. Titles take `tracking-title`.
  Never `font-bold` outside the score; a page's own title is the `subject-title` class.
  Nothing under 12 px, no blocks of capitals. `tabular-nums` on every value that changes in place.

### Targets, undo, the installed app

- 44 px targets; 40 px at least in a dense laptop row, 36 px only in a long side navigation.
- A loss that can be undone happens at once with Undo in its toast. Only one that can't, or that reaches others, asks
  first.
- The installed app locks zoom; a browser tab keeps it. Text is unselectable outside fields. `dvh`, never `vh`; bars add
  the safe-area insets.

### Working style

- Upstream skills' scripted openings are skipped. Review output is one table per finding group: Severity, Location,
  Before, After, Why. In a loop, follow `work-loop`.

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
