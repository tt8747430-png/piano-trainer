# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `app`
- Item: [shots-focus] Focus boxes from the 28 December screenshots
- Reached: all seven screenshot items built, committed and pushed (dc2f005ae, 72e48e039); left: see the signed-in editor and level page in Chrome, write the rulings into the specs, move the items to done.md
- Checklist: Fix the 28 December screenshots
- Steps: Log the feedback and watch the video (100%); Fix focus boxes everywhere (90%); Redo note hover and example layout (0%); Rebuild the lesson editor ribbon (85%); Move block styling out of the pop-up (0%); Redo level page and its editor (0%); Fix menus and the Keyboards settings (0%); Check in Chrome, commit and push (60%)

## The owner's asks, verbatim (open)

- (2026-12-28) "Here, I'll give you some screenshots and the feedback for them." (16 pictures, `~/Desktop/Screenshot 2026-12-28 at 13.08.25` to `13.14.57`, and `~/Desktop/Screen Recording 2026-12-28 at 13.19.08.mov`), with this pasted text:
  > In this screenshot, let's record the video. Do you see my mouse here in this screenshot? This hover over the note is bad. We should have proper hovering and a proper note system. This looks very bad.
  >
  > Here is empty space, and the button is not correctly placed. I don't know. I don't like that it's placed at the top, and when I hover over the note, it's also not very good. Fix this one.
  >
  > Here, I don't know whether the hover over the lessons is also not very good, and the spacings are also very bad. The layout is also very bad. This is on the left, and here is an empty space. Here and here is also empty space, and the edit button is also not very visible.
  >
  > Start and find, I don't know, maybe correct. Also, I don't know whether this is correct and should be like this. I don't quite like this disabled button, Publish, how it looks, what it means, and what it says.
  >
  > These drag handles: I don't quite like this layout and how it looks, because it's not quite understandable that this one includes all of this, and also the borders. When I click on the text, I also don't like them.
  >
  > Now, this ribbon, like the Microsoft Word ribbon, is not very good. How it's made now, I don't quite like its pin state. From now, look how Microsoft Word does this. Also, it has some bugs: code notes hover over this ribbon and not under. Fix all other bugs, and such buttons are also over this. Improve the layout.
  >
  > These borders, I also don't like them. Here also, how tabs look on focus is also very bad, and this layout is also bad. I don't quite like how this appears to edit or to style them, and also this one, how it appears. When I don't click, it looks like this, and when I click on it to edit, it looks like this. I don't quite like this approach. Maybe merge with the ribbon or something else, some other edit.
  >
  > I don't like this: when I click here and style, it appears like this, a strange pop-up. It's not very intuitive and convenient to style this in such a pop-up. Also, these one blocks are not very understandable: what they mean and what they relate to.
  >
  > We have very, very many focus and problems here around. Hardness: here, the focus is not correct, and I don't quite like this row very well. I think, look how Obsidian does, or how others do this, and we know we need to make sure that we don't have this focus problem anymore, anytime in the future.
  >
  > I don't quite like how, when I click this button, the closed position of this arrow is pointing down, and then, because it doesn't have enough space, it appears here. I don't know whether this is correct, but it's not very convenient, and I don't quite like this. Pop-ups and how they look and behave.
  >
  > Also, here, the spacing is also very bad, and when I hover this, this part for the info button remains empty and not focused, and such bugs. This one doesn't look at all like a button for me to click, or how, or what options it has, and it also doesn't look very good. Don't like this.
  >
  > Also, the display sounds here also doesn't. It's also very badly described, and I don't like why these things and this explanation also. Connect by Bluetooth: the order and the layout are also very bad. I don't like this. This one also looks very bad. I don't quite like this. This one also looks very bad with this wrap text, and then this pen changes bindings and all touch things. Okay.

## Questions for the owner (recorded, not asked; the loop built its recommendation)

- [ ] (2026-12-26) Sixteen songs keep their English names in Russian because no Russian original is confirmed: `came`, `face`, `fellow`, `glory`, `heaven`, `house`, `lift`, `mercy`, `nojs`, `soon`, `together`, `wander`, `wonder` (Called to Play, level 1), `wonderful`, `swing-low`, `michael-row`. Which Russian names do you sing them under? Recommendation: keep the English until you name them.

1. (T2, 2026-12-18) Delete the draft course `add` from the database? It is an empty placeholder (titled "add", no
   Russian title, no lessons, made 2026-10-29, nothing refers to it). The backup and `revert.sql` are ready in
   `piano-data/archive/backups/database/2026-12-18-draft-course-add/`; the delete asked for a confirmation that
   expired unanswered, so the row is still there. Recommendation: delete it.
2. (T5, 2026-12-18) The task said cadences, drill levels and fingerings become database rows. Built instead: the
   cadence voicings and scale fingerings are JSON in the app (fixed theory tables, like the chord and scale data),
   and the drill levels stay code (each is a recipe built by rules, not a list). Hanon became a row as asked, and
   the guide, legal and credits are `document` rows. Say if any of these should be rows the admin can edit.

## Queue (open)

- [ ] [first-sync-overwrites] Bug, loses data: at the first sign-in in a browser, an entry both sides have (a song's progress, an edited song) keeps the browser's copy and drops the account's (`src/shared/lib/sync/merge.ts`, `byKey` ignores `newer`; the runner means the account to win). Starts with a failing test. Outside the design system, so it waits unless the owner says otherwise
- [ ] [ds-signed-in] The design system site and the parts never seen on screen, looked at signed in as the admin
- [ ] [jam-missed] A Jam's missed chord is saved as a wrong one (`jam-run.ts`: a step is only clean, slip or pause), so Practice history says "Wrong notes" where the result said "Missed". Needs a new saved value, which the live app's `isRunStep` refuses: only with a release, not while the loop is on the design system
- [ ] [history-marks] Version history records only changed notes and chords (`edit-score/model/moments.ts`: `none` counts nothing else), so an edit of moves, slurs, dynamics or text leaves no moment and "Current" shows the older score

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
