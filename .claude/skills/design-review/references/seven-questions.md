# The seven questions, then scan first

The depth behind checklist lines 1, 6, 11-16 and 21 of `SKILL.md`. Ask both parts of every screen, phone and laptop:
boards by Day (the canvas draws Day only), the app's screens by Day and Night. A "no" is fixed before the publish, never only reported. What premium means for the area, and the one
decision only Piano Trainer would make, are settled before drawing (`canvas-design`, Premium).

Sources: a UI-design channel's videos, "the seven things every good UI has", "weirdly perfect", "every UI concept in
ten minutes" and "three tells you've never built a dashboard" (condensed in
`canvas-design`'s [lessons-from-videos](../../canvas-design/references/lessons-from-videos.md)).

## The seven questions

The same buttons, cards and inputs can look like a product people pay for or like something an AI tool made in 30
seconds. The difference is seven things.

### 1. What is the one thing this screen is for, and is it the most obvious thing on it?

- One thing the eye goes to first: the biggest, highest-contrast element. Everything else is quieter.
- Usually fixed by removing, not adding: a second equal button becomes a link, a stat bar goes.
- On a settings sheet, the one control the learner came for is at the top.
- Here: one honey control per screen (`piano-ui`). On Chords it is the chord's name over the hands, and Play.

### 2. Is every gap on the scale, and does spacing show what belongs together?

- Every gap on the 4/8 scale ([spacing-audit](spacing-audit.md)).
- A label sits close to its field; items in a section are closer than the sections are to each other. Grouping
  then needs no line or box. The ratios: [laws](laws.md), Spacing.
- Not every element given the same padding: that spreads things evenly and nothing reads as a group.

### 3. Does hierarchy come from weight and colour, not just size?

- A title is only a little larger than the body, but darker and heavier; secondary text is Soft Ink.
- Two families (a book serif for names, a sans for reading and acting). Headings slightly tighter.
- Five sizes on one card is the problem. The type's anatomy as numbered checks (12px floor, ink-to-ink gaps, three
  tracking values, four weights, tabular or proportional figures): [laws](laws.md), Type anatomy. An app screen
  rarely needs text larger than 24px outside its one name; a dashboard never.

### 4. Is the accent used only where it matters?

- Most of the screen is the warm neutrals; the one accent is on the main button, focus and a link.
- The paints mean one thing each, by where they appear (chord tones, the hands, the chrome as washes).
- Semantic colour only where it means something: grass for learned and connected, crimson for wrong and
  destructive, ochre for a gap. Colour for purpose, never decoration.

### 5. Is every piece of content real?

- Real songs, chords, names, numbers and the app's `en` strings (`src/shared/i18n/locales/en`); never placeholders
  or round invented numbers.
- Music is spelled as a musician writes it. **Never transform a chord symbol** (no `text-transform: uppercase` over
  one: E♭m7 becomes E♭M7, another chord). Capitals only for labels without music in them.

### 6. Do radius, borders, shadows and icons match everywhere?

- One radius per kind of surface; a nested element a little smaller, concentric with its container.
- Borders 1px and subtle; shadows only on what floats. By Night a card is lighter than the page, its line lower in
  contrast, a chip's paint dimmed. If a shadow is the first thing you notice, it is too strong.
- One icon set, one size and stroke, on the text's line; the sizes are `piano-ui`'s.

### 7. Does every animation come from where the user acted?

- A menu grows from its button; a popover from the side it opens on; a sheet rises from the edge and follows the
  finger; a toast slides in from the edge and stacks.
- The durations and the one curve are `piano-ui`'s. Opens a little slower than it closes; nothing fades in from
  nowhere, nothing moves under reduced motion. Deeper: `emil-design-eng`, `improve-animations`.

## Scan first

Nobody reads a screen. A learner arrives with one question (which chord, which setting, which song) and hunts until
the answer turns up.

### 1. Is every element held by at least two edges?

- A receipt is hard left and hard right; only what nobody reads is centred. A card has four edges, and a row of
  avatar and name gives a fifth to stack on.
- Do not fill empty space with more content: move content onto an edge, or make a new edge.
- Every row of a list is an edge for the row below. Dividers stop at the content's column.

### 2. Is the content differentiated, or one undifferentiated wall?

- More white space only makes a wall longer. Vary it: a picture where a thing is referenced (an avatar, a chord
  diagram, a cover), and group by what the learner hunts by (a due date, a level, a key).

### 3. Is a picture doing the reading wherever one exists?

- When something is unclear, do not explain harder; find the picture that shows it. Here: the notes on the staff,
  the keys lit in the chord's paints, the hands, the chips of a chord's tones.

### 4. Does every control say what it does and answer when touched?

- Every button has rest, hover (on a pointer), pressed, focus-visible and disabled; loading where it waits. A field
  has focus, error with its message beside it, and warning.
- Every action answers at once: a spinner while fetching, a toast when done, a small motion that confirms.

### 5. Is emphasis the difference from its neighbours?

- A checkbox off is a thin border; on, it earns a fill and a check.
- Values at their default are grey; the one changed from its default is ink (Piano settings › Sound, MIDI keyboard).
- To make one thing stand out, quiet its surroundings. Here: one honey control.

### 6. Are there cards inside cards?

- Borders on borders and three radii stacked add no structure. A single line, a column edge and sections dissolve
  the cards into the screen. Where a card belongs at all: [laws](laws.md), Cards.

### 7. Does the data drive the form?

- A value from a short fixed set is a chip; numbers right-aligned with tabular digits; long text truncates;
  inactive rows shaded. Data with a time to it is a timeline or a chart, not a table sorted by time.

### 8. Is the right thing hidden until it is wanted, and is the hidden UI there?

- Frequent and important sits high (a labelled button); rare and secondary low (an icon on hover, a swipe), revealed
  as soon as the learner looks for it. Never a new page for it.
- The UI you cannot see: a tooltip (`[data-tip]`) on every icon-only control, hover actions, the first run's one
  pointer. A first run is sequenced, never six bullets in a modal.

## On our canvas

| Question                   | Where to look                                                                                |
| -------------------------- | -------------------------------------------------------------------------------------------- |
| 1 focal point              | whole-screen shots, both sizes: look, then remove                                            |
| 2 spacing                  | `checks/spacing_measure.js`; [spacing-audit](spacing-audit.md)                               |
| 3 hierarchy                | `checks/review_measure.js` (fonts, weights)                                                  |
| 4 accent, 6 details        | `checks/system_measure.js` (colours, radii, shadows)                                         |
| 5 content                  | the board's text against `src/shared/i18n/locales/en`; `ux-writing`                          |
| 7 motion, Scan 4 states    | the board's `<style data-motion>` (hover, pressed, `:focus-visible`); shots 60ms after a tap |
| Scan 1 edges, Scan 6 cards | `lines.mjs` ([edge-lines](edge-lines.md))                                                    |
| Scan 8 hidden              | `[data-tip]` on every icon-only control                                                      |

`checks/` is `piano-data/design/canvas/checks/`. A question that cannot be answered on the canvas (motion in a still
drawing) says so.
