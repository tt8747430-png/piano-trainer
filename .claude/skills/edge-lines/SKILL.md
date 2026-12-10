---
name: edge-lines
description: Use in piano-trainer on every screen or canvas board before a publish or port, and whenever the owner draws lines or boxes over a screenshot, says a card "feels wrong", spacing "feels too big" or "empty", things are "wrong aligned", or a page has "two focus points".
---

# Edge lines

> The everyday list is [`owner-way/references/screen-check.md`](../owner-way/references/screen-check.md), which
> merges this skill's questions with the others; this file keeps the depth and the sources.

The owner checks a screen by drawing on it: lines down the left edges, across the tops, between blocks, boxes round
what feels wrong. This skill does the same, measured, then names the law each mark breaks and fixes it the same turn
(`owner-way`: fix what you notice). It runs with `seven-questions` (the seven and Scan first), never instead of them.

The laws, their sources and what they ask here: [references/laws.md](references/laws.md). Read it once a session.

## 1. Draw the lines

Shoot at the owner's own devices, never an invented size (owner, 2026-11-17: "why dont you take the real sizes of the
devices that i gave you"): `phone` 402×874 (iPhone 17 Pro, the installed app), `phone-small` 393×852, `phone-safari` 393×695 (Safari's bars showing), `phone-side`
852×393, `ipad` 744×1133, `tablet` 1024×768, `mac` 1710×904 (MacBook Air in Safari), `mac-app` 1710×984. A board is
always shot at its own device and cropped to its screen; the shot is that screen, nothing round it.

```bash
# a canvas board (RT is the canvas runtime, as checks/run.mjs)
RT=$SP/dcrt/artifact-type/dc-runtime.js node .claude/skills/edge-lines/scripts/lines.mjs PublicSong phone $SP/lines/pub.png
RT=… node .claude/skills/edge-lines/scripts/lines.mjs PublicSongLaptop mac $SP/lines/pub-l.png
# an app screen on the dev server
node .claude/skills/edge-lines/scripts/lines.mjs http://localhost:5191/songs phone $SP/lines/songs.png '[{"scroll":600}]'
# a flow: how a page changes into its sibling (All songs to Explore), at one device
RT=… node .claude/skills/edge-lines/scripts/lines.mjs flow SongsLaptop '[]' ExploreLaptop '[]' mac $SP/lines/flow.png
# many boards or screens in one run, several at once (JOBS), each overlay named after it; exits 1 on any PROBLEM
RT=… node .claude/skills/edge-lines/scripts/lines.mjs each phone $SP/lines Songs Explore PublicSong
```

A board is shot as soon as its screen has drawn and its fonts are in, an app screen once it has settled (the same wait
as `shots.mjs`), never after a fixed pause. Without `RT` a board stops with a line saying so.

**`WIRE=1`** draws the board as its wireframe (the mebis course's phases: sketch, wireframe, mockup, prototype; `ui-and-mockups`, Building a screen, 4): no colour, no words, no pictures, each surface a grey outline, each line of text a grey bar, so the structure (focus, groups, edges, frame) is judged before the look. A screen that throws prints `PROBLEM the screen throws` before anything else.

Steps are a JSON list: `{"click": selector}`, `{"hover": selector}` (a tooltip or hover state), `{"wait": ms}`, `{"scroll": px}`, `{"shot": path}` (the page as it stands, before the overlay: a hover's tooltip shows only here), `{"eval": js}` (prints a measure, `EVAL [...]`). It prints `PROBLEM` and `NOTE` lines
and writes the shot with:

- dashed blue lines on every block's left edge and top; **red** where two blocks miss each other by 1–12px;
- each gap between neighbours, green on the 4/8 scale, **red** off it;
- **orange** outlines round every card (a lighter ringed surface), so the boxes are seen as the eye sees them.
- **purple** insets inside every card and pane (where its words start, its top and bottom), and **teal** gaps between
  its rows: how the box and what it holds relate, not only where their edges fall (owner, 2026-11-17: "how the left
  part like the Playlists card and its each playlist relate to each other not only how are they aligned").

It judges those relations too (PROBLEM or NOTE):

- the screen itself scrolled (its scrollLeft or scrollTop not 0): a focus or scrollIntoView moved a screen that hides its
  overflow, so every layer stands off its edge while the shot, cut to the screen, looks whole;
- a box's content off its centre (top and bottom insets differ by more than 4);
- rows as far apart as the box's edge, or further: the box no longer reads as their group (the gap inside a group is
  smaller than the group's edge, proximity); a row holding a heading or a hairline starts a new group and is a break;
- rows of one list on two rhythms, or alike rows of different heights (similarity);
- the rows' words starting on near-miss edges inside one list (a picture hidden from readers is not their words);
- a box closer to its neighbour than its contents are to its edge: it reads as part of the next thing;
- a filled thing within 8 of a box's corner not concentric with it;
- a heading as far from what it heads as from what is above it, or further: it reads as the end of the last group.
- A block centred in a row (a title beside a search) is read by its row's top.
- A folded section's head (its button `aria-expanded="false"`) heads nothing while it is shut, and is not judged as a heading.
- A dialog over a scrim (Settings, a New sheet) is the screen while it is open: only what is inside it is measured, never the page behind.
- Not counted: a gap inside an engraved page (`article` "Page n"), which is the music's spacing scaled to fit, not the screen's.
- Not counted, being no group's heading or row of words: a sheet's or dialog's title under its grabber, a glyph centred in a small tile (6°, a numbered circle), a segment's label, and the acts inside one toolbar (a dock's groups sit close by design).
- boxes side by side whose edges cross: one starts inside its neighbour's height and ends below it (owner, 2026-11-17:
  "the method books box crosses this lines that define where a box finishes"); every card's bottom is drawn across the
  screen in dashed orange, so the crossing shows;
- columns side by side whose tops miss by up to 40 while they share most of their height: a slip, not two columns;
- the page's gutter: on a phone a column starting further in than 20 with nothing drawn at its left (a margin kept for a control not shown, an edit handle), and more than 24 bare between the bar and the first content (a band nothing fills);
- a bare band under a column: on a wide screen, boxes side by side sharing a top whose content ends 48 or more apart (the course's cover beside its name), the shorter one's paper left unused (owner, 2026-11-17: "these empty spaces on the left under the sections should not be"); its content belongs in the bar, the foot or a band across the top;
- a row cut in two: on a wide screen, a list row whose words end more than 240 from its trailing mark (a chevron, a Next, a value) reads as two things (proximity; owner, 2026-11-17, a course's lesson rows marked): narrow the list, set it in columns, or bring the end in. A table is read down its columns: rows lined up under a header row of three or more labels are not counted, so every column of a table carries its heading;
- Fitts: a target under 44 on a phone or 40 on a laptop (its `::before` reach counted);
- targets side by side 2–7 apart edge to edge (NOTE): 8 apart, or one joined row (0–1 apart, or inside one toolbar,
  tab row, radio group or nav capsule), never in between (laws, A phone is not a small laptop 4); a target under
  another layer at its centre (a chart's tile scrolled under docked keys) is no one's neighbour;
- Hick: more than seven choices at once in one bar, menu, tab row or radio group (a menu or radio group counted by
  its largest group between separators or headings, an open submenu apart; a menu is a layer, never a lone card);
- Von Restorff: more than one honey act on a screen;
- contrast: text under 4.5:1 (3:1 when large);
- similarity: pills, round buttons or rounded controls of one screen at near-miss heights (1–6px apart).

A flow (owner, 2026-11-17: "learn also to draw lines and to determine how the page changes when switching from one
page to another … what controls changes how they move") matches every control, title, field and pane of page A to
page B by its name and prints `FLOW` lines: what moved (by how much), what changed size, what is new, what went. A
part of the page's frame (the bar, its title and acts, the side pane, the search, the column the content starts on)
that moves or resizes between sibling pages is a PROBLEM, and so is a frame that keeps under 80% of its parts in
place: the learner must see where they went, not a new page (Jakob's law; consistency). The shot is A beside B: kept
parts dashed green, moved or resized red with an arrow from where they were, new blue, gone struck through in purple.
Run it for every pair of sibling pages a change touches (the places of one area, the tabs of one page, a list and its
item), and for a sheet opening over its page.

**How it measures** (owner, 2026-11-18: "fix all the wrong measured pixels"): a block's left edge is where the eye
reads it: a drawn surface (its own fill, ring or border) by its box, anything else by its first word, icon or picture.
A bar is a band and keeps its Back on the kit's 12, so it is left out of edge pairs, and so is a side rail of places (a vertical tab list), the frame's own column; a sheet of the score's paper (a page, the Panorama sheet) and the desk it lies on are the music's own surfaces, never cards; and a sheet docked across the screen's foot (the phone's palette) is a layer, never a lone card; the current row's wash and a bar's
band are read by their words; what runs the screen's full width has no edge to meet. Room made by centring (a column
centred in what is left, a margin set to auto) is room, not a gap. A sheet docked at the screen's foot, or a box whose
row bleeds to its edges (the keys), is not judged by its insets, and a row hung outside its box is not its content. A
board is opened at the device asked for (`mac` is a laptop, whatever the board's name). Scroll steps wheel over the
page, never the sidebar. A dialog is modal when it says so or a scrim wider or taller than it stands before it or a
wrapper of it (Base UI's drawer), and then only it is read: a heading or gap under the scrim is not on the screen; a
sheet's title in its head names the sheet; a 1px focus guard is no neighbour. A dialog is modal too when a fixed scrim covers the
whole screen wherever its portal puts it (Base UI's dialog); then the band under it counts neither its honey nor its
choices. Cards in two panes that each scroll on their own (a
rail's panel beside the chart) are columns by their divide, and their edges are never read as crossing, nor their tops as missing (only their first headings meet). Parts centred on one line (a band's two-line name
beside its toolbar) meet by their middles, not their tops, each read by its own box (a heading in a centred row
is not given the row's top for one end and its own bottom for the other). A popover, menu or list that opens at its
control (inside Base UI's fixed positioner, its popup itself static) is a layer: its edges are its control's, never
the page's. Two columns whose first headings share a line are level by their words, whatever their boxes (a panel's 64 head
row beside a chart's 44 section row); a pane hung flush from the bar and over half the screen tall (a rail, a panel)
is the frame, and its top is never an edge the content must meet. Alike is one shape in one fill: a white value pill and a filled act button are two parts, not one at two
sizes. Two regions that scroll apart (a rail's panel and
the chart) are compared only at rest; once either has scrolled their edges say nothing. A mark drawn on the music (a
note, a syllable, a tempo) is sized by the engraving, not as a button: it is no Fitts target and no one's neighbour. A control is reached by a
label stretched over its row (a switch row) or by the pseudo-element of the thumb it fills (a slider). A finding the tool prints is a fault to fix on the board; a misreading is a fault in the tool,
fixed in the tool the same turn, never kept as a list of known false reads.

Then **look at the shot** (Read the png). The script finds near-misses and off-scale gaps; only the eye finds the rest.

## 2. Ask of the shot, in this order

1. **Where does the eye go first?** It must be what the page is for (the music on a song's page, the songs in a
   library). If a box, a band or a button wins, quiet it: take the box away, not add weight to the subject.
2. **How many focal points?** One honey act per screen. Two acts of different weight in one box, or two floating
   buttons, is two focal points: one floats (M3: one FAB), the other goes to what it acts on.
3. **Is every card earning its box?** A card is a thing you can open, among its siblings (NN/g, M3). The page's own
   subject on its own page is never a card; a lone white card on the paper is a box dropped there; homogeneous items
   are a list. Remove the box and see whether whitespace and a heading already group it: if so, the box goes.
4. **Does each box hold its own?** Its insets balanced, its rows closer to each other than to its edge, one
   rhythm, alike rows alike, words on one edge, its heading nearest what it heads (the purple and teal lines).
5. **Do edges meet?** Every block sits on a shared left edge and its top on a neighbour's top (HIG: aligned items read
   as related). A red line is a near-miss: make it the same edge, or clearly different (16+).
6. **Do gaps say what belongs together?** Inside a group smaller than between groups, always; every gap on the scale.
   One gap repeated everywhere groups nothing; a gap wider than both neighbours' groups (a card floating 64 from the
   pane) cuts a thing off from what it belongs to.
7. **Is space balanced?** No column of content beside an empty band; no full-width coloured strip (a false floor, and
   "a separate colored stripe" reads as outside the content, NN/g).
8. **Is every bar full?** A bar holds the page's name (or the place's), Back, and the page's own acts. An empty bar
   is a hole at the top of the page.
9. **Is anything there that was removed?** Check the area's rulings (a pedal, a keyboard strip, a toolbar box).
10. **Is every control honest and readable?** It does what its word and its place promise (no dark pattern, no
   misleading link); colour is never the only sign; two type families, sizes by level; text 4.5:1.

## 3. Fix, then draw again

Fix every PROBLEM and every "no" above in the generator (or the app, for a port), rebuild, and run the lines again
until the shot is clean and the eye goes where it should. Name the law in the spec's ruling: "a lone card
(common region overused, NN/g)", not "looked off".

## In a loop

One line per screen inside the turn: what the lines found and what changed. Never a closing report (`owner-way`).
