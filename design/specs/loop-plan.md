# The loop's plan

Every ask the owner sends mid-loop is written here first, verbatim, as a queued item, before any other work; the
loop then works the queue top to bottom, one item a turn of the steps below, keeps Now current as each step ends, and
moves each item to `loop-done.md` when committed. The session-context hook prints Now, the open asks and the queue
after every compaction, so the plan is read from the file, never from a summary.

## Steps for each item

1. Research (`piano-data/research`, the area's spec rulings; `grep` the feedback log, history, for the thing in hand).
2. The canvas generator in `design/canvas`; `python3 build.py && python3 index.py && python3 checks/regress.py`.
3. Shoot the board (`checks/run.mjs`); ledger line **pending** in `design/canvas/CHANGES.md`; commit.
4. Check the boards locally (shots from `checks/run.mjs`); the ledger line stays **pending**. Publish in one batch
   when a queue item is finished or about five lines are pending (owner, 2026-12-10: "do you really need to publish
   the artifact so often, don't you have it locally?"); then move the lines to Changes with the version.
5. Port to the app from the board's code; `npm run typecheck`; check it in the browser at 402 and 1710.
6. The decision written once (owner, 2026-12-10: "write in the one place spec"): its line in the area's index
   (`design/specs/<area>.md`) and its section in the topic file (`design/specs/<area>/<topic>.md`); Prettier on touched
   files.
7. Commit by path, push to the session branch. One line, then the next item. Only "stop" ends the loop.

## Now

- Area: `score-editor`
- Item: Layout's controls as proper text controls, grouped.
- Reached: the merges and automation (split-spec, parallel states, now.mjs); next, Layout's controls: today's panel shot and its controls listed.

## The owner's asks, verbatim (open)

- 2026-12-10: "and also can you add and check all the features for possibilities to make them also more intuitive by
  copying the real life behaviours: drag the slur onto another notes to connect them or drag from the top of the leg
  of the note to another top of the leg of tue notes to connect them like the 8th notes are connected and all such
  intuitive things"
- 2026-12-10: "these chords why so strange selection styles also i dont like this blue bar and when i click on it i
  wnat it to be selected like a text box and double click to edit the text. all of the text also should behave like
  normal textboxes and drag and drop freely both horizontally and vertically and also make something like help where to
  correctly place the things like this in powerpoint something like this. and also all the actions in the pallete are
  not very good grouped or mixed and very hard to find what i want. and also look at the other editors how they group
  this also maybe from those that we dont yet have reasearched. and also i dont like how half of the actions disappear
  where i dont select a note or something like this. and also text on the pallete also doesnt work very well. and also
  document why did you do this choices so that we dont have such bad choices in the future. and look more also on the
  example images when you do ui. i have many photos for you to look at" (screenshots: a chord symbol "C" in a grey
  rounded box when chosen, "C/B" with a blue caret bar at its left; a PowerPoint slide with dashed alignment guides
  and red spacing arrows between boxes; the palette's Text section, names cut ("Equivalent c…", "Roman num…",
  "Nashville nu…", "Rehearsal m…") and the expression words' glyphs cut at the left ("antabile", "espress").)
- 2026-12-10: "plus the drag this steam to another beam doesnt work and i dont like this crescendo or diminuendo how
  it is done because it is very misleading and also this slur i alos dont very like how it look it is also very
  misleading, i though of something like this point for the drag the steam. but you can improve and fix this"
- 2026-12-10: "there are still a lot of things you didnt account for the tab walking and all the palete actions and
  also the pallete should be also when poppe dbe able to be doccked to the right left bottom like a normal window on
  windows should behave or even maximize or proper close bottom. here examples also from jetbrains rider. and there are
  also problems with scrolling like you see here and we have two scroll bars. and i want proper text controls and edits
  and not this strange things in the layout and properly grouped also and also other bugs from the layout tab."
  (screenshots: a focus ring cut round the tempo word "Andante"; a huge rounded focus ring round the staff name
  "Piano"; the Accompaniment fold's ring cut by the panel's scrollbar; JetBrains Rider's tool window menu: View Mode ›
  Dock Pinned, Dock Unpinned, Undock, Float, Window; Move to; Resize; Hide ⇧Esc; its Dock button and a floating
  window's minimise, maximise and close; Layout's "Space between staves 6 spaces" over a bare bar; the editor laptop
  with the score and keys in the top third and a second scrollbar beside a bare page under them; Layout's Text styles
  as radio rows and segmented pt choices.)
- 2026-12-10: "and here why it says preview when i can edit all of this. remove the preview and make proper
  implementation of the layout to be live." (screenshot: Layout open, "Preview of your score" over the page, the
  score editable under it.)
- 2026-12-10: "and i dont like this addint chords palete, refactor it. i want to type direclty in the chord box and
  not in a separate box. i dont know but refactor it also."
- 2026-12-10: "and i added to you all the palete of the dorico and also the structures and groupings and all the
  windows and tabs and group them better like it does or make a more intuitive layout" · "i mean the images" (the
  images did not reach the session; asked again; meanwhile `research/dorico/palettes`, `ui-flow` and the Dorico
  screens in `reference-apps/dorico` are the source.)
- 2026-12-10: "i dont like this chords edit, make proper refactor with proper styles and layout, research for
  examples and refactor"
- 2026-12-10: "how can you speed up the development and design" (answered in chat; the speed-ups the loop can take alone are queued below)
- 2026-12-10: "write in the one place spec and do you really read the feedback in full and hold in memory because it
  is thousands of lines?" (done: decisions only in the spec; the log is history, grepped, never read whole)
- 2026-12-10: "how would you refactor this list of items to read or compact or merge this and how would you refactor
  the hook to read always the relevant things" · "imrpove also further and further refactor of these and better plan
  and things like this"

## Queue (open)

- [ ] [layout][words][canvas][look] (first) Layout's controls as proper text controls, grouped: Space between staves a real slider with its value,
      Text styles as font and size fields grouped by what they print; every Layout bug found fixed.
- [ ] [canvas] The laptop boards built without `.replace` patches on the phone's output (`ED4L = ED4.replace(...)`,
      `_PANELOLD`): each patch folded into the kit or the board's own generator, so a changed state list can never
      silently drop a laptop state again; `rebuild.sh` shows no board reverted.
- [ ] [text][drags][canvas][look] (2026-12-10, first) Text on the score as text boxes: a chord symbol (and every printed text) chosen shows a
      text box's frame, never the grey fill or the blue caret bar; a click chooses it, a double click edits its text,
      a drag moves it freely both ways; while dragging, alignment guides and spacing arrows as PowerPoint's smart
      guides (snap to the other texts' edges and centres, equal gaps shown). Research PowerPoint, Keynote, Figma,
      MuseScore's and Dorico's text editing; look at the owner's photos in `piano-data` first.
- [ ] [palette][words][canvas][look] (first) The palette regrouped, as Dorico's panels, windows and tabs (the owner's Dorico images when they arrive): every section audited against MuseScore 4's palettes, Dorico's panels, Sibelius's
      ribbon, Flat's and editors not yet researched (Notion, Finale, StaffPad, Noteflight, Guitar Pro, LilyPond's
      Frescobaldi); groups named as musicians look for them; keys never hidden when nothing is chosen (greyed with
      their reason, in place); the Text section's names never cut and its glyphs never clipped; each choice and why
      written in the spec as rulings, with the old choices and why they failed, so they are not made again.
- [ ] [drags][canvas] (first) The stem drag to another beam fixed (it does not work), with a visible handle point at the stem's tip
      to grab, as the owner drew.
- [ ] [drags][notation][canvas][look] (first) Hairpins (crescendo, diminuendo) and slurs redrawn so they do not mislead: their look and their handles
      researched in MuseScore, Dorico, Sibelius and Flat, then built.
- [ ] [notation][data] The 128th note (the tick grid doubled, every saved song kept). Waits for the owner's word on saved data:
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward.
- [ ] [notation] Stemlets on rests under a beam (Sibelius's keypad, Dorico's): Verovio draws none (tested), drawn by the app.
- Parked: MuseScore's per-bar Stretch ({ }): Verovio ignores a measure's width (tested 2026-12-10, identical note positions).
