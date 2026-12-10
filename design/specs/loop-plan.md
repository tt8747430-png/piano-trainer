# The loop's plan

Every ask the owner sends mid-loop is written here first, verbatim, as a queued item, before any other work; the
loop then works the queue top to bottom, one item a turn of the steps below, keeps Now current as each step ends, and
moves each item to `loop-done.md` when committed. The session-context hook prints Now, the open asks and the queue
after every compaction, so the plan is read from the file, never from a summary.

## Steps for each item

1. Research (`piano-data/research`, the area's spec rulings; `grep` the feedback log, history, for the thing in hand).
2. The canvas generator in `design/canvas`; `design/canvas/rebuild.sh`.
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

- Loop: running
- Area: `score-editor`
- Item: [drags][notation][canvas] A duration dropped on a note; an accidental dragged off
- Reached: ask recorded; next: check the duration tiles' drop, build the accidental drag-off

## The owner's asks, verbatim (open)

- 2026-12-10: "this is not a reason to exclude features" (on my dropping a duration dropped on a note and an
  accidental dragged off because none of the four editors has them)
- 2026-12-10: "but i also mean the thing where they talk about the almost no loading time and very quick
  responsivenes" (pasted: Dennis Brotzky, "How's Linear so fast? A technical breakdown", performance.dev: the database
  in the browser, optimistic mutations, modern-only builds split per route and per package, modulepreload, a service
  worker precaching the rest, the font preloaded with crossorigin, an inlined app shell themed before paint, render
  first and authenticate second, granular re-renders, every action a shortcut, a command palette over local data,
  only transform and opacity animated, highlights in at once and out over 150 ms.)
- 2026-12-10: "i want to improve our app architecture to be more responsive like the linear did. research more about
  its architecture and technology and how can we improve this also. and also read these and find the insctructiosn that
  you can add to our app and implement them. be as precise as possible and when possible no summaries but precise
  instructions" (pasted: Behind the Products' Linear episode transcript (tooltips, menus from their trigger, the
  submenu's triangle, the label picker, the sync engine, animation with a purpose, themes from three values); Satori
  Graphics' colour and layout transcripts; preff's Liquid glass component and its video; four layout breakdowns: a
  poster's grid broken on purpose, an exhibition guide with the answers in one column.)
- 2026-12-10: "and the same way we connet two notes like two 8ths with stem or slur the same intuitive way we should be
  able to disconnect them like draggin the stem or slur back or selecting and deletings it and find more opportunities
  for intuitive notations. also like drag and drop the text from the pallete and such things and continue in loop and
  dont stop"
- 2026-12-10: "continue in loop and fix all hte instructions taht maded you stop" (I ended a turn on a closing
  report after publishing v1109, and earlier ended one to wait for an agent)
- 2026-12-10: "no we still refactor the instructions to speed up the development and designin g" (the hairpin
  question was a reminder; the loop stays on the instructions refactor until it is finished)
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
- 2026-12-10: "and i added to you all the palete of the dorico and also the structures and groupings and all the
  windows and tabs and group them better like it does or make a more intuitive layout" · "i mean the images" (the
  images did not reach the session; asked again; meanwhile `research/dorico/palettes`, `ui-flow` and the Dorico
  screens in `reference-apps/dorico` are the source.)

## Queue (open)

- [ ] [drags][notation][canvas] (2026-12-10, first) A duration tile dropped on a note gives it that length; an
      accidental dragged off its note removes it (released more than a space away), one Undo each. Built though no
      competitor has them: absence there is no reason to leave a gesture out.
- [ ] [layout][notation] A font per text part, and sizes for chord symbols and tempo and expressions (the board's Text
      styles): a store shape change kept readable from today's saves, and each part's font and size given to the
      engraving (`textFamily`, Verovio's `harm` and `tempo` fonts).
      loading screens, changes sent in the background) against this app's stores, router and Supabase sync; fix
      every wait the learner sees (a route's lazy chunk, a spinner, a network round trip an action waits on). Then
      the pasted transcripts as precise rules in `craft-details.md`, each built: tooltips (first after a delay, the
      next at once; short delay for icons), menus and popovers growing from their trigger, a submenu's safe
      triangle, a picker that opens focused on its filter and keeps a toggled row in place until reopened, motion
      only with a purpose, colours by job, decision info beside the step it changes.

      Sibelius before it is built: a duration tile dropped on a note changes its length; an accidental dragged off its
      note removes it; a rest dragged up or down; a note dragged sideways to the next beat; a pedal line's ends
      dragged (as a slur's); a tie made by dragging a note's ring onto the same pitch is already built.

      Text styles as font and size fields grouped by what they print; every Layout bug found fixed.

      enables Undo but no beam changes; find where the mark goes and make it reach the notes shown. Found: the draft
      (`readDraft`, 5040 ticks a beat) holds only rh notes at 25200 and 27720 (the second lasting to 35280), while the
      score prints eighths at 30240: what the editor prints for this chart song is not the draft an edit changes.
      Cause: the editor prints `arrangeDraft` (`tune: true`, the melody copied into the piano's right hand) while
      `readDraft` fills unwritten bars from `performed` (`tune: false`), so an edit to a copied melody note lands on
      the draft's right-hand notes under it. Decide: route an edit of a copied tune note to the melody layer, or
      print the copied tune notes as not editable on the piano staff.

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
- [ ] [notation][data] The 128th note (the tick grid doubled, every saved song kept). Waits for the owner's word on saved data:
      5040 ticks a quarter has no whole 128th; annotations' `at` and the layout's `rest-…-<tick>` keys are saved
      in ticks, and a store's version bump sets its old save aside and starts empty (`saved-store.ts`), so the
      finer grid would hide every learner's songs unless the stores learn to carry a save forward.
- [ ] [notation] Stemlets on rests under a beam (Sibelius's keypad, Dorico's): Verovio draws none (tested), drawn by the app.
- Parked: MuseScore's per-bar Stretch ({ }): Verovio ignores a measure's width (tested 2026-12-10, identical note positions).
