# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `app`
- Item: [fewer-components] Merge the look-alike components, fix what the recording shows
- Reached: reading the recording
- Checklist: Have far fewer components
- Steps: Read the recording and list every point (0%); Count the look-alikes in the code (0%); Merge dialogs (0%); Merge keyboards and staffs (0%); Merge player bars and pages (0%); Fix cuts, focus rings and spacing (0%); Refactor search, focus mode, properties (0%); Check in Chrome, commit and push (0%)

## The owner's asks, verbatim (open)

- (2026-12-28) with `~/Desktop/Screen Recording 2026-12-28 at 14.40.32.mov` (8 min 28 s):

  > We still have a lot of duplicate components and things like that that we don't actually need. Look, for example, at this while it loads. Look at this delete playlist dialog. Why do we even have such a kind of dialog when we already have a dialog? Why do we need a separate component called Delete Playlist Dialog, Share Playlist, or Report Dialog? Why? Maybe some of them, but some of them are just the same dialog with different text and things like that.
  >
  > We have such things and this. These song previews, or I don't know, this piece cover is also very bad and has very bad spacings. For these song previews, we have separate components with different styles, different things, and different options, such things. This is also very bad. We need proper songs, like in the editor or player. This also has very bad spacings and margins. When I click on it, it's also very bad. This chord exceeds the spacing. It exceeds its borders, and this also I don't quite like. Should be improved a little bit. This also should be improved. Look at these borders, look at these black keys: they exceed what they need, and here also, it's also very bad. When I zoom, it also looks like this.
  >
  > Other things that we have are:
  >
  > - This live keyboard: we have a separate component for this.
  >
  > - A screen keyboard.
  >
  > - An example keyboard.
  >
  > - Live hands.
  >
  > - Keyboard settings: separate keyboard settings.
  >
  > - MIDI settings or other tapable stuff: it's another type of stuff that we need to manage and maintain, and not the one shared stuff type.
  >
  > - Displayable progressions: another type of component that we need to manage, and it has different styles, different components, and such things.
  >
  > Wait mode prompt is also not very good. This tempo popover should also be refactored.
  >
  > These interval explorers and other things: why are they one component, or is this a whole page of the app? Aren't they built from other components? Do we need to have a separate component called Interval Explorer, Score Explorer, or other things?
  >
  > I don't like this Note Input Keys. I don't know how it's called, the component from the widget Score Panels. This properties panel is also very bad and should be refactored.
  >
  > We still have a problem with the focus, or these focus things with angles that are cut. For example, here is around an angle. We have a not-round focus ring, and this is also very bad. This not-zone is also very bad, and we need to manage it.
  >
  > We have a separate palette sheet for this. It's also very bad, and I don't like this row component row for this. I don't know how it's called. We have another separate thing, like playable score. These also should be merged, and it's very bad.
  >
  > We have a song player bar, and in another place I saw somewhere another thing that is almost the same thing. I don't know where this was. We have a phone song player bar. It's also maybe well, almost the same as SongBar.
  >
  > I don't like this app navigation and this, how it's called, full mode or focus mode button. This search is also very bad, and I don't like it. This search button opens this popover. Refactor this button also, and make it another merge for all the components so that we have a lot fewer components to manage.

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

- [ ] [fewer-components] The owner's recording of 14:40: merge the look-alike components and fix what it shows; split into items once the recording is read
- [ ] [sweep-1228d] A fresh look on the phone: Learn, Songs, a song, Practice, Chords, the Player, the editor, Settings
- [ ] [jam-missed] A Jam's missed chord is saved as a wrong one (`jam-run.ts`: a step is only clean, slip or pause), so Practice history says "Wrong notes" where the result said "Missed". Needs a new saved value, which the live app's `isRunStep` refuses: only with a release, not while the loop is on the design system

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
