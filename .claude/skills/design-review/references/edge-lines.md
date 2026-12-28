# Edge lines

Check a screen by drawing on it: lines down the left edges, across the tops, between blocks, boxes round what feels
wrong. `scripts/lines.mjs` does this, measured; then name the law each mark breaks
([laws](laws.md)) and fix it the same turn. It runs beside [seven-questions](seven-questions.md), never instead.

## 1. Draw the lines

Run from the piano-trainer root. Devices are the real ones (`SKILL.md`, Devices); a board is always shot at its own
device and cropped to its screen. A board needs the canvas runtime: `RT=<dc-runtime.js>` the first time, after which
`piano-data/design/canvas/checks/runtime.mjs` finds its cache (no runtime: read the Design artifact type once and pass
its `dc-runtime.js`).

```bash
L=.claude/skills/design-review/scripts/lines.mjs
# a canvas board (from piano-data/design/canvas/practice/project/<Board>.dc.html)
RT=$SP/dc-runtime.js node $L PublicSong phone $SP/lines/pub.png
node $L PublicSongLaptop mac $SP/lines/pub-l.png
# an app screen on the dev server (npm run dev), with steps
node $L http://localhost:5173/songs phone $SP/lines/songs.png '[{"scroll":600}]'
# a flow: how a page changes into its sibling, at one device
node $L flow SongsLaptop '[]' ExploreLaptop '[]' mac $SP/lines/flow.png
# many boards or screens in one run (JOBS in parallel); exits 1 on any PROBLEM
node $L each phone $SP/lines Songs Explore PublicSong
```

`$SP` is the session scratchpad. A board is shot once its screen has drawn and its fonts are in; an app screen once it
has settled (`settle.mjs`, the same wait as `shots.mjs`), never after a fixed pause.

**`WIRE=1`** draws the board as its wireframe: no colour, words or pictures, each surface a grey outline, each line of
text a grey bar, so structure (focus, groups, edges, frame) is judged before the look.

Steps are a JSON list: `{"click": selector}`, `{"hover": selector}`, `{"wait": ms}`, `{"scroll": px}`, `{"shot": path}`
(the page before the overlay: a hover's tooltip shows only here), `{"eval": js}` (prints `EVAL [...]`). It prints
`PROBLEM` and `NOTE` lines and writes the shot with:

- dashed blue lines on every block's left edge and top; **red** where two blocks miss each other by 1-12px;
- each gap between neighbours, green on the 4/8 scale, **red** off it;
- **orange** outlines round every card, and every card's bottom drawn across the screen in dashed orange;
- **purple** insets inside every card and pane, **teal** gaps between its rows: how the box and what it holds relate, not
  only where their edges fall.

## 2. What it judges (PROBLEM or NOTE)

- the screen itself scrolled (scrollLeft or scrollTop not 0): a focus or scrollIntoView moved a screen that hides its
  overflow, so every layer stands off its edge while the cropped shot looks whole;
- a box's content off its centre (top and bottom insets differ by more than 4);
- rows as far apart as the box's edge, or further: the box no longer reads as their group (proximity); a heading or
  hairline row starts a new group;
- rows of one list on two rhythms, or alike rows of different heights (similarity); rows' words on near-miss edges;
- a box closer to its neighbour than its contents are to its edge;
- a filled thing within 8 of a box's corner not concentric with it;
- a heading as far from what it heads as from what is above it (rule 3 of [laws](laws.md), Spacing: PROBLEM under 1×,
  NOTE under 1.5× and over 4×);
- boxes side by side whose edges cross; columns whose tops miss by up to 40 while sharing most of their height;
- the page's gutter: on a phone a column starting further in than 20 with nothing at its left, or more than 24 bare
  between the bar and the first content;
- a bare band under a column on a wide screen (content ending 48+ apart beside a neighbour): its content belongs in the bar, the foot or a band;
- a row cut in two: on a wide screen, a list row whose words end more than 240 from its trailing mark (a table under a
  header row of three or more labels is read down its columns and not counted);
- Fitts: a target under 44 on a phone or 40 on a laptop (its `::before` reach counted); targets 2-7 apart (NOTE): 8
  apart or one joined row, never in between;
- Hick: more than seven choices at once in one bar, menu, tab row or radio group;
- Von Restorff: more than one button filled with `--primary` on a screen;
- contrast: text under 4.5:1 (3:1 when large);
- similarity: pills, round buttons or rounded controls at near-miss heights (1-6px apart).

Not counted: a gap inside an engraved page (`article` "Page n"); a sheet's title under its grabber; a glyph centred in
a small tile; a segment's label; the acts inside one toolbar; a folded section's head while shut. A dialog over a
scrim is the screen while open: only what is inside it is measured.

**A flow** shows how a page changes into its sibling: it matches every control, title, field and pane of page A to page B by name and prints `FLOW` lines:
moved, resized, new, gone. A part of the frame (the bar, its title and acts, the side pane, the search, the content's
column) that moves or resizes between sibling pages is a PROBLEM, and so is a frame keeping under 80% of its parts
(Jakob's law; consistency). Run it for every pair of sibling pages a change touches, and for a sheet over its page.

## 3. How it measures

Measure what the eye sees. A block's left edge is where the eye reads it: a drawn surface
(its own fill, ring or border) by its box, anything else by its first word, icon or picture. Left out of edge pairs: a
bar (a band, its Back on the kit's 12), a side rail of places, the score's paper and its desk, a sheet docked at the
foot, anything full-width. Room made by centring is room, not a gap. Popovers, menus and lists at their control are
layers: their edges are the control's. Two panes that scroll apart are compared only at rest, by their divide, their
first headings meeting. Parts centred on one line meet by their middles. A mark drawn on the music is sized by the
engraving, never a Fitts target.

A finding the tool prints is a fault to fix on the board; a misreading is a fault in the tool, fixed in `lines.mjs` the
same turn, never kept as a list of known false reads.

Then **look at the shot** (Read the png). The script finds near-misses and off-scale gaps; only the eye finds the rest.

## 4. Ask of the shot, in this order

1. **Where does the eye go first?** What the page is for. If a box, band or button wins, quiet it.
2. **How many focal points?** One blue main action per screen; two acts of different weight in one box is two focal
   points.
3. **Is every card earning its box?** A card is a thing you open, among siblings. Remove the box and see whether
   whitespace and a heading already group it.
4. **Does each box hold its own?** Insets balanced, rows closer to each other than to its edge, one rhythm, heading
   nearest what it heads (the purple and teal lines).
5. **Do edges meet?** A red line is a near-miss: make it the same edge, or clearly different (16+).
6. **Do gaps say what belongs together?** Inside a group smaller than between groups; every gap on the scale.
7. **Is space balanced?** No column beside an empty band; no full-width coloured strip (a false floor).
8. **Is every bar full?** The page's name, Back, and the page's own acts.
9. **Is anything there that a ruling removed?** The area's spec.
10. **Is every control honest and readable?** Colour never the only sign; one type family, Geist; text 4.5:1.

Fix every PROBLEM and every "no" in the generator (or the app, for a port), rebuild, and run the lines again until the
shot is clean. Name the law in the spec's ruling: "a lone card (common region overused, NN/g)", not "looked off".
