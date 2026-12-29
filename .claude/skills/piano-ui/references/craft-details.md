# Craft details

Small rules that compound, drawn from design videos and from the design-engineering
skills in Tim Gabe's "Why People Trust Products That Look Made With Care" (ibelick/ui-skills, jakubkrehel
make-interfaces-feel-better, emilkowalski/skills, benjitaylor `stageshow`); only what fits Piano Trainer is kept. The
generic craft behind each row lives upstream (`make-interfaces-feel-better`, `emil-design-eng`); where the two differ,
[SKILL.md](../SKILL.md)'s Overrides win. Read before any screen, beside [ui-and-mockups.md](ui-and-mockups.md).

## Details that compound

| Area                 | Rule                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Numbers              | Any value that changes in place is `tabular-nums` (tempo, bar, count, timer).                                                                                                                                                                                                                                                                                                                                                                    |
| Text                 | Headings `text-balance`, body `text-pretty`, running text at most about 65ch; truncate or clamp in dense rows.                                                                                                                                                                                                                                                                                                                                   |
| Plurals              | Counts go through ICU plural rules in en and ru, never "1 songs" or a hand-made suffix.                                                                                                                                                                                                                                                                                                                                                          |
| Dates                | Relative for a week ("3 days ago"), then the absolute date.                                                                                                                                                                                                                                                                                                                                                                                      |
| Corners              | Nested surfaces look concentric on the corner scale 4, 6, 8, 10, 12: the inner corner is the step nearest the outer radius less the inset; never a new value.                                                                                                                                                                                                                                                                                    |
| Alignment            | Optical over geometric: a play triangle and a lone icon in a circle are nudged until they look centred.                                                                                                                                                                                                                                                                                                                                          |
| Icons                | One set (Lucide), stroke matched to the text beside it, `currentColor`; outline by default, filled only for the active state (the heart).                                                                                                                                                                                                                                                                                                        |
| Hit area             | 44px on touch, 40px at least in a dense laptop row, widened by a pseudo-element when the mark is smaller; two never overlap.                                                                                                                                                                                                                                                                                                                     |
| Images               | A song cover gets a 1px outline at 10% black, or 10% white by Night.                                                                                                                                                                                                                                                                                                                                                                             |
| Fixed things         | `dvh`, never `vh`/`h-screen`; fixed bars add the safe-area insets.                                                                                                                                                                                                                                                                                                                                                                               |
| Empty                | Every empty state has one clear next action.                                                                                                                                                                                                                                                                                                                                                                                                     |
| Errors               | Shown beside the action that failed.                                                                                                                                                                                                                                                                                                                                                                                                             |
| Loss                 | What can be undone happens at once with Undo in its toast; only what can't, or reaches other people, asks first through `confirm()`.                                                                                                                                                                                                                                                                                                             |
| Framing              | A loss is named as one: "Your 12 songs live only on this phone"; the way out names its cost ("Keep on this phone only"); always true.                                                                                                                                                                                                                                                                                                            |
| Hierarchy            | The value outranks its label (120, then "BPM" quieter), never a column of "label: value" rows.                                                                                                                                                                                                                                                                                                                                                   |
| Over a picture       | An icon on a cover or photo gets a backing, so it reads on a light picture as well as a dark one.                                                                                                                                                                                                                                                                                                                                                |
| Lines                | Dividers are soft hairlines; closer spacing, not a line, says two things belong together.                                                                                                                                                                                                                                                                                                                                                        |
| Labels               | No redundant label ("Tempo: 120 BPM" is "120 BPM"); a badge is one or two words.                                                                                                                                                                                                                                                                                                                                                                 |
| Inputs               | Chosen by frequency: a wheel or slider for a one-time value in a known range, a stepper or field for frequent or precise entry.                                                                                                                                                                                                                                                                                                                  |
| Defaults             | Every choice starts on the usual answer; the button says what it will do ("Show 12 patterns").                                                                                                                                                                                                                                                                                                                                                   |
| Same part, same look | Two search fields differ only in placeholder; small controls share one radius; Back and Skip match.                                                                                                                                                                                                                                                                                                                                              |
| Feedback             | A press shows at once: a solid button goes down 2px, a quiet part changes its fill; a spinner for a longer wait; what was saved marks where it went (a dot on its tab).                                                                                                                                                                                                                                                                          |
| Charts               | A value axis, flat bar ends, one bar per thing counted; read before admired.                                                                                                                                                                                                                                                                                                                                                                     |
| Choices              | Every choice offers Skip, an "other" with search, and a way back.                                                                                                                                                                                                                                                                                                                                                                                |
| Colour               | Neutrals first; colour only for data, what is chosen or switched on, and the acts (blue, Play yellow).                                                                                                                                                                                                                                                                                                                                           |
| Context              | A number carries its comparison (since last week, with an arrow); good or bad by emphasis, not red and green.                                                                                                                                                                                                                                                                                                                                    |
| Tables               | Numbers aligned right; rows show hover; what can be pressed shows hover.                                                                                                                                                                                                                                                                                                                                                                         |
| Controls             | No duplicates, no Apply: changes take effect live; a switch for on/off, checkboxes for several, a slider labelled at both ends.                                                                                                                                                                                                                                                                                                                  |
| Phone                | Type and targets are no smaller than on a laptop; one direction of scroll per section; no card in a card.                                                                                                                                                                                                                                                                                                                                        |
| Names                | A control's spoken name holds the words it shows (axe `label-content-name-mismatch`, `npm run e2e`): a sign or glyph key (4/4, ♯) has its name as `sr-only` text in a `relative` control (an unpositioned one lets the name widen a scroller), not an `aria-label`; a shown value is spoken as shown ("maj7, Chord type"); a card whose content is a chart is a stretched link over it; nothing pulses at half contrast but the skeleton itself. |

## Motion

The values are [SKILL.md](../SKILL.md)'s Overrides (curve, durations, what may move). The reasons, for when an upstream
skill argues otherwise:

- Things done tens of times a day change instead of animating: the cost repeats on every press.
- Only `transform`, `opacity` and colour, properties named: smooth on a phone, nothing animates by accident.
- Never `ease-in`: it is sluggish at the start, where the eye is.
- Nothing from `scale(0)`: nothing in the world appears from nothing.
- Transitions over keyframes for state that changes mid-way: they can be interrupted.
- No enter animation on first render: the page does not move on its own.
- Motion only with a purpose (where a dragged thing lands, what just changed): a screen where everything moves has
  nothing to look at.

## From Linear and design videos

From the transcripts of (Behind the Products: Linear; Satori Graphics on colour and on layout) and
from Linear's sync engine (github.com/wzhudev/reverse-linear-sync-engine; Tuomas Artman, "Unexpected benefits of going
local-first", Local-First Conf). "Built" marks a rule already in the code.

| Area              | Rule                                                                                                                                                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tooltips          | Every icon-only control names itself in the kit's tooltip on hover and on keyboard focus: `HoverTips`, mounted once in `RootLayout`, reads the `aria-label` of a control with no text, or its `title` (moved to `data-tip` so the browser's own never shows). Built.                     |
| Tooltip timing    | The first after 100 ms for a name, 400 ms for a hint over a control that already says what it is; the next one hovered within 400 ms shows at once, without its fade. Never on touch. A tip whose words the control already shows is not drawn. Built (`packages/ui/src/HoverTips.tsx`). |
| Menus             | A menu or popover grows from its trigger: `origin-(--transform-origin)` on every popup in `packages/ui/src/primitives`. Built.                                                                                                                                                           |
| Submenus          | A submenu stays open while the pointer crosses towards it diagonally (the safe triangle): Base UI's `Menu.SubmenuTrigger` does it; never a hand-made submenu.                                                                                                                            |
| Pickers           | A picker of several opens with its filter focused; typing filters, arrows move, Enter toggles. The chosen are grouped first when it opens; a row toggled while it is open stays where it is until the picker is reopened.                                                                |
| Speed             | No loading state for what is on the device: a local screen paints from the stores at once; a spinner only for what must come from the network. A route's code is fetched on intent (`defaultPreload: 'intent'`).                                                                         |
| Saving            | A store's change shows at once and is saved off the tap's frame: `createSavedStore` saves 150 ms later, coalesced, at once on `pagehide` or when the page hides; a read sees the waiting save. Built.                                                                                    |
| Opinion           | A rare field lives one step away (in a menu, a More), so the screen says what the usual way is; one person owns a thing.                                                                                                                                                                 |
| Colour jobs       | Before choosing colours, write each one's job (background, read, notice, where next); one colour, blue, for "where next". From a fixed palette, vary by giving one colour the biggest surface, never by adding colours.                                                                  |
| Contrast          | Check text at the size it is seen: shrink the screen to 50% and 25%; fix midtones that blur together by lightness, not hue.                                                                                                                                                              |
| Layout            | The answer to a question asked of several rows sits in one column, row by row (the exhibition guide's closing times); what changes a decision sits beside the step it changes, never after it.                                                                                           |
| Breaking the grid | Only where two things must visibly meet (the shoe through the ruler); everywhere else the grid holds.                                                                                                                                                                                    |
| Tangents          | Two edges either meet clearly or keep a clear gap; never a sliver between them.                                                                                                                                                                                                          |
| Series            | Repeat the frame (type, baseline, one colour tab) so the content inside can vary.                                                                                                                                                                                                        |

## Rules from design articles

From articles by Chawla, Nurkhon, Malewicz, Babich). Each is a rule to follow, not a trend to note.

1. **Bars stay, quietly.** Every bar and the phone's tab bar are flat surfaces and stay on screen while the page
   scrolls under them: never hidden by scrolling. The phone's page bar is full width and gains a hairline once content
   passes under it; its action bar is docked to the bottom edge, full width, with a line above it. A bar may shrink
   while scrolling down only if its board draws the smaller state, and then grows back on the first scroll up.
2. **No trend textures.** No metal, mirror-ball, jelly, neumorphic extrusion, shader, particle field, 3D carousel,
   endless gallery, parallax or mascot on any screen. Flat colour only; a texture is allowed only where it is the
   music itself (the staff, the keys).
3. **Motion confirms an act, or it is not drawn.** Allowed: a menu or popover growing from its trigger, a sheet rising,
   a toast arriving, a check after Save, the keys lighting as they sound. Not allowed: motion on load, motion that
   loops on its own off the music, motion on scroll.
4. **Every width holds.** A screen is drawn at 402 and 1710, and must also hold at 744 (iPad mini, upright), 852×393 (a
   phone on its side) and 1024: nothing cut, overlapping or stranded in an empty band. A passport foldable opened is
   a short, wide tablet and falls in this range. `design-review` checks these widths.
5. **A component is handed over with all its states.** A kit part made or changed in `packages/ui` (and its board
   helper) carries, in the same commit: default, hover (pointer only), pressed, `focus-visible` (the app's one
   outline, 3px of `ring` 2px out, from `theme.css`; never restated), disabled (neutral, with the reason beside it, no
   pointer), and loading where the act waits (a spinner in place of its icon, the label kept).
6. **A token is a decision.** A new or changed token in `src/styles/` is named by its role (`surface`, `text-muted`,
   `radius-card`), never by its look (`blue`, `gray-1`); the paints (`paint-*`, `wash-*`) are the one exception, being
   the music's data colours. In the same commit a one-line note says what it is for and when not to use it. A token
   nothing uses is deleted; two that serve one role become one.
7. **Tab walks every style**. The ring reaches 5px past its control (3px wide, 2px off), so every style made or changed,
   on the canvas and in the app, leaves it room or moves it in:
   - a control flush with an edge (a rail tile at the window, a full-width row in a card, a sheet's scroller) takes the
     ring inside, `focus-visible:-outline-offset-3`, as `Group.tsx`, `Listbox.tsx` and `AddItemButton.tsx` do;
   - a scroller of controls (a shelf, a key row, a chip strip) pads 6px on its cross axis and takes it back in margin
     (`-my-1.5 py-1.5`), so the ring is never cut by its own scroller;
   - a clip kept for corners or a long name (a card's `overflow-hidden`, a `truncate` label) opens while it holds the
     focus: `has-focus-visible:overflow-visible`;
   - a control reached by Tab and half out of view scrolls fully in, to its snap point in a snapping shelf
     (`startFocusReveal`, `src/shared/lib/focus-reveal.ts`, with the ring's `scroll-margin`); never `preventScroll` on
     a Tab.

   `design-review`'s `shots.mjs` presses Tab after every step (`TABS`, 40 by default) and reports each ring cut, by
   what and by how much (`CUT ring of …`); a port or a style change is not done while one is reported.

8. **Tune by numbers, then fix them.** A value tuned by eye on the canvas (a duration, an inset) is written into
   the board's code as a number and into `src/styles/` when it is a token; never "about" or "feels right".

## Not adopted

- **Agentation** (benjitaylor/agentation, PolyForm Shield 1.0.0, not open source): a click-to-annotate overlay.
  Not used; screenshots do this job here.
- **Stageshow's** faux product UI is for marketing illustrations; its "real words only where the story is" and "no
  empty corners" rules apply to the canvases.
