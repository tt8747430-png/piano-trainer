---
name: seven-questions
description: Use in piano-trainer on every screen, canvas board or port, before each publish and before calling a screen done; when the owner says a screen "looks AI-made", "cheap", "off", "cluttered", "too dense", "a wall of text", or a screen has cards inside cards.
---

# The seven questions, then scan first

> The everyday list is [`owner-way/references/screen-check.md`](../owner-way/references/screen-check.md), which
> merges this skill's questions with the others; this file keeps the depth and the sources.

Ask both parts of every screen, phone and laptop, Day and Night, before each publish and again before a port is
called done. A "no" is fixed before the publish, never only reported. `edge-lines` measures the same screen; it runs
beside these questions, never instead of them. What premium means for the area, and the one decision only Piano
Trainer would make, are settled before drawing (`redesigning-a-screen`, Premium).

## The seven questions

The same buttons, cards and inputs can look like a product people pay for or like something an AI tool made in 30
seconds. The difference is not talent but seven things, and every good interface has all of them.

Source: a UI-design channel's video, "the seven things every good UI has" (transcript, 2026-11-10;
`redesigning-a-screen/references/lessons-from-videos.md`).

### 1. What is the one thing this screen is for, and is it the most obvious thing on it?

- One thing the eye goes to first: the biggest, highest-contrast element. Everything else is quieter.
- Usually fixed by removing, not adding: a second equal button becomes a link, a stat bar goes.
- On a settings sheet, the one control the learner came for is at the top.
- Here: one honey control per screen (`DESIGN.md`). On Chords it is the chord's name over the hands, and Play.

### 2. Is every gap on the scale, and does spacing show what belongs together?

- Every gap on the 4/8 scale (`design-consistency`, [the spacing audit](../design-consistency/references/spacing-audit.md)).
- A label sits close to its field; items in a section are closer than the sections are to each other. Grouping
  then needs no line or box.
- Not every element given the same padding: that spreads things evenly and nothing reads as a group.

### 3. Does hierarchy come from weight and colour, not just size?

- A title is only a little larger than the body, but darker and heavier; secondary text is Soft Ink.
- One or two fonts (here a book serif for names, a sans for reading and acting). Headings slightly tighter.
- Lines short enough to read. Five sizes on one card is the problem.
- The type's anatomy, held as numbered checks (12px floor, ink-to-ink gaps, three tracking values, four weights,
  tabular or proportional figures): `edge-lines/references/laws.md`, Type anatomy. Large headings tighten by its
  tracking rule (10), at a line height of 110 to 120%. An app screen rarely needs text larger than 24px outside its
  one name; a dashboard never.

### 4. Is the accent used only where it matters?

- Most of the screen is the warm neutrals; the one accent is on the main button, focus and a link.
- No gradient on the background, headline, buttons and badges. Colour everywhere means nothing stands out.
- Here: the paints mean one thing each, by where they appear (chord tones, the hands, the chrome as washes).
- Semantic colour only where it means something: grass for learned and connected, crimson for wrong and
  destructive, ochre for a gap. Colour for purpose, never decoration.

### 5. Is every piece of content real?

- Real songs, chords, names, numbers and the app's `en` strings; never placeholders or round invented numbers.
- Music is spelled as a musician writes it. **Never transform a chord symbol** (no `text-transform: uppercase`
  over one: E♭m7 becomes E♭M7, another chord). Keep capitals for labels without music in them.

### 6. Do radius, borders, shadows and icons match everywhere?

- One radius per kind of surface; a nested element a little smaller, concentric with its container.
- Borders 1px and subtle; shadows, on what floats, soft and layered, deeper by Night, never one heavy blur.
- Icons one set, one size and stroke, sitting on the text's line (`ui-craft`, feel-better icons). An icon in a 44px
  button is 20px, a place's icon 24px (`DESIGN.md`), rarely larger.
- By Night there are no shadows to lift a card: a card is lighter than the page, its line lower in contrast, and a
  chip's paint dimmed. If a shadow is the first thing you notice, it is too strong.

### 7. Does every animation come from where the user acted?

- A menu grows from its button; a popover from the side it opens on; a sheet rises from the edge and follows the
  finger; a toast slides in from the edge and stacks.
- Short and eased out, at the durations and on the one curve in `owner-way/references/craft-details.md`, Motion; it
  opens a little slower than it closes, and closing gets out of the way at once.
- Nothing fades in from nowhere, nothing snaps with no motion, and nothing moves under reduced motion.

## Scan first

Nobody reads a screen. A learner arrives with one question (which chord, which setting, which song) and hunts until
the answer turns up. Everything below makes a screen faster to scan without telling anyone where to start.

Sources (transcripts, 2026-11-10; `redesigning-a-screen/references/lessons-from-videos.md`): a UI-design channel's
"weirdly perfect" video (a receipt, a checklist, edges), its "every UI concept in ten minutes", and its "three tells
you've never built a dashboard" (questions 7 and 8).

### 1. Is every element held by at least two edges?

- A receipt is hard left and hard right; only what nobody reads is centred. A card has four edges, and a row of
  avatar and name gives a fifth to stack on.
- Do not fill empty space with more content. Move content onto an edge, or make a new edge (a row of buttons lined
  up with the avatar) for the next things to sit on.
- Every row of a list is an edge for the row below. A larger icon loses the bottom edge: add a subline to restore it.
- Dividers stop at the content's column; running them across the whole screen breaks the edges.

### 2. Is the content differentiated, or one undifferentiated wall?

- More white space only makes a wall longer. Instead, vary it: a picture where a thing is referenced (an avatar, a
  chord diagram, a cover), and group by what the learner hunts by (a due date, a level, a key).
- This is why tables and lists help a long text: they differentiate it.

### 3. Is a picture doing the reading wherever one exists?

- A stop sign needs no word. Diagrams, icons and the music itself register at a glance; a paragraph of facts does not.
- When something is unclear, do not explain harder (a label, a tooltip, a comparison); find the picture that
  shows it. A row of icon-only actions still needs words or a placement that says what each does.
- Here: the notes on the staff, the keys lit in the chord's paints, the hands, the chips of a chord's tones.

### 4. Does every control say what it does and answer when touched?

- Signifiers: a container groups and marks the chosen; grey text is inactive; a chip is a value you can change in
  place, where a menu would hide it.
- Every button has rest, hover (on a pointer), pressed, focus for the keyboard, and disabled; a loading state where
  the work takes time. A field has focus, error with its message beside it, and warning.
- Every action answers at once: a spinner while fetching, a toast when done, a small motion that confirms (a copied
  chip sliding up).

### 5. Is emphasis the difference from its neighbours?

- A checkbox off is a thin border; on, it earns a fill and a check. Nobody colours the off state.
- Values at their default are grey; the one changed from its default is ink, so it finds the eye. Six coloured
  chips that all say "default" are six blue checkboxes that are off.
- To make one thing stand out, quiet its surroundings rather than shouting it louder. Here: one honey control.

### 6. Are there cards inside cards?

- Borders on borders and three radii stacked do not add structure. A single line, a column edge and sections can
  dissolve the cards into the screen; every row still stacks on the one above.
- Cards or not, the aim is the same: a screen scanned in a second. Where a card belongs at all:
  `edge-lines/references/laws.md`, Cards.

### 7. Does the data drive the form?

- Build around what the screen shows. A value from a short fixed set is a chip; numbers are right-aligned with
  tabular digits so they line up by place; long text truncates; inactive rows are shaded.
- Data with a time to it is a timeline or a chart, not a table sorted by time; a summary rolls it up.
- Colour comes from the data (the urgent one in crimson, a person by their avatar), never sprinkled in to look nice.

### 8. Is the right thing hidden until it is wanted, and is the hidden UI there?

- Progressive disclosure: the spectrum of explicitness runs from a labelled button always on screen, to an icon,
  to an icon on hover, to a swipe. Frequent and important sits high; rare and secondary sits low, revealed as soon
  as the learner looks for it (a remove on hover with its tooltip, a swipe on a row). Never a new page for it.
- The UI you cannot see is most of a finished product: tooltips on every icon-only control and every unclear label,
  hover actions, a copy chip, the comment mark, a popover's states, the announcement of something new.
- A first run is sequenced, never explained at once: one pointer at the most important action, then the next, or a
  short checklist. Never six bullet points in a modal on arrival.

## On our canvas

| Question | Where to look | Tool |
| -------- | ------------- | ---- |
| 1 focal point | whole-screen screenshots, both sizes | look, then remove |
| 2 spacing | `design/canvas/checks/spacing_measure.js` | `design-consistency` (the spacing audit) |
| 3 hierarchy | `review_measure.js` (fonts, weights) | `design-consistency` |
| 4 accent | `system_measure.js` (colours) | `design-consistency` |
| 5 content | the board's text against `src/shared/i18n/locales/en` | `ux-writing` |
| 6 details | `system_measure.js` (radii, shadows) | `ui-craft` |
| 7 motion | the board's `<style data-motion>`; screenshots taken 60ms after a tap | `ui-craft` (motion) |
| Scan 1 edges | whole-screen screenshots, both sizes: what is centred, and should anyone read it? | `edge-lines` |
| Scan 2 differentiated | lists and settings sheets: a picture or a group where the learner hunts | |
| Scan 3 pictures | every line of facts: could the staff, the keys or a chip show it? | |
| Scan 4 states | the board's `<style data-motion>` (hover, pressed, `:focus-visible`); the States tool for loading, error, offline | |
| Scan 5 emphasis | value rows: grey at the default, ink once changed (Piano settings › Sound, MIDI keyboard) | |
| Scan 6 cards | `system_measure.js` (radii, borders): nested surfaces | `edge-lines` |
| Scan 7 data | lists, tables, settings values: chips for fixed sets, digits aligned, time as a line or chart | |
| Scan 8 hidden | `[data-tip]` on every icon-only control; hover and swipe actions; the first run's one pointer | |

## Reporting

In a loop, one line inside the turn, never a closing report (`owner-way`). Otherwise one line per question, the seven
then the eight: kept, or fixed with what changed. A question that cannot be answered on the canvas (motion in a still
drawing) says so.
