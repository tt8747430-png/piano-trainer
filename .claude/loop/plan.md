# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `app`
- Item: [metronaut] The other Metronaut features compared with ours
- Reached: panels and Properties committed; next: compare Metronaut's features
- Checklist: Have far fewer components
- Steps: Read the recording and list every point (100%); Count the look-alikes in the code (100%); Merge dialogs (100%); Merge keyboards and staffs (50%); Merge player bars and pages (60%); Fix cuts, focus rings and spacing (85%); Refactor search, focus mode, properties (70%); Check in Chrome, commit and push (0%)

## The owner's asks, verbatim (open)

- (2026-12-28) "and also run code reviews on these components and the whole UI package, and make proper code review, proper refactoring, and proper no backward compatibility or legacy components or legacy code or some other things, leftovers and so on." → [fc-review]

- (2026-12-28) "Look also how it does it, so you have a better implementation and better flows and animations and so on." → [metronaut]

- (2026-12-28) "But I don't see in the images you looked the image with the preview. Something you didn't do a proper research." → [metronaut]: see the preview itself (picture, video or the app) before building

- (2026-12-28) "And also look at the Metronaut app. It has some cool features for the score, like previewing the next part and some other cool features. Check it also." → [metronaut]

- (2026-12-28) "and I still don't like the properties, how it looks and how it belongs to other options in the Rail, and why can't we like minimize the sidebars or like something like this? I want more customizability." → [props-rail], [panels-minimize]

- (2026-12-28) "It's also not very understandable what this dotted option in the length section does. Why does it have this button? Like when I click, it should have a popover, but nothing happens. Or I don't understand something." → [dotted-length]

- (2026-12-28) "And with the back and close option from button, check also other components that do such things and bad patterns and bad practices. Not only buttons, but other components." → [fc-practices]

- (2026-12-28) "Where in my message did you read that I said to remove the resizing? Quote my message. Quote. And don't assume something from my messages. Ask, or I don't know, research for how a component should be done. And say, when I say contradicting instructions and such things." → rule for every item: quote the ask before removing anything; resizing comes back in [fc-panels]

- (2026-12-28) "Also, this button, you said back and close are no options of a button, but why do we need such options? Isn't a button like just a button with an action, and when the action is called it can do whatever we want and we don't need these options? Or I don't understand something. Use proper implementations and proper code. Also use skills for looking how you should make an actions for buttons or something like this. Don't make some useless things like this." → [fc-button]

- (2026-12-28) "But where did you find out that the panels in the editor and our other places should be with a fixed size? Use proper panels, use proper components with proper features and like resizable and other things. Research more how these components should be done." → [fc-panels]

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

- 2026-12-28, 15:25 (sent while the loop ran, naming two screenshots, 02.57.32 and 02.57.25), verbatim:

  > Hi,Hi, so I don't quite like this component called Pika and all other components that have such behavior. Picker component is called picker. So I don't like this. So when I click on it, we get a popover that is bigger and wider than the component itself and has very strange spacing, and I don't quite like it. So I don't quite like also the stepper component and its buttons, like this bars minus and bars plus component. I don't quite like it, and why its tooltip says this. I don't like the styles of this component. Research how other components are done and improve it also.And also improve the states. I don't quite like it. Don't we have too many, or duplicates, or something like that? We improve this, fix, research more how it's done correctly and properly. Screenshot 2026-12-28 at 02.57.32.png Screenshot 2026-12-28 at 02.57.25.png And also here some more explanations on how to write things. For more information, load the Material Design system and guidelines and look directly at the images and at the text also. and improve also the shapes and also the shadows and layers. Make proper layers, proper shadows, proper control, proper corners and other things we need to improve them also. and then there is something wrong with this text fill component, and when it's focused it's also very wrong. It has some double borders, and one of them is like square corner, and then why do we have a separate inline text and then another localized text, label control, share rights checkbox and other components?

- 2026-12-28, 15:32, verbatim:

  > And check other components for things such as duplicates, similar things, or other things that are not needed.

- 2026-12-28, 15:40, verbatim:

  > And also, what is this about view and about text editor? Why is it called so, and other components like this? Fix this also. Merge, refactor, and so on.

- 2026-12-28, verbatim (answered in chat; TextField is built on Field):
  > But why do we still have a text field and a separate field component?
- 2026-12-28, verbatim (answered in chat):
  > Why, even after compaction, do you have 200,000 context tokens?
- 2026-12-28, verbatim (about Field and TextField: one Field, TextField goes):
  > Can't we make just one component?
- 2026-12-28, verbatim (the same: one Field; SearchField checked against it):
  > But why do we need this separate text field component? Is it really needed? Or do we merge all the field components into the text field?
- 2026-12-28, verbatim (answered in chat; the definition is in the spec and on the Field page):
  > What would you define as a field component? Make a proper definition.
- 2026-12-28, verbatim (answered again in chat, shorter):
  > But you didn't answer my question.
- 2026-12-28, verbatim (answered in chat: by design, Field is the frame around one control; the site's group is now "Fields"):
  > But why a text field can contain text, a pick, a stepper, or switch? Doesn't these are separate components? I don't understand.
  > Or is it so wanted? So by design? Or should we refactor this?
- 2026-12-28, verbatim:
  > Why do we have components for icons? Is it so? Do we need this, or should it be refactored?
- 2026-12-28, verbatim:
  > And then these menus, these components like info tip. Why do we have a separate component for a info tip, or it's just a pop-up? Another components from this menu, do we need them or should we merge them somehow? And why do we still have an adaptive dialog and then a name dialog? And then also a confirm dialog?
  > Make a proper search and proper research over all of our components and merge and refactor them.
- 2026-12-28, verbatim (answered in chat: FieldError goes; Field has `error`, a form's message is a one-line StatusMessage):
  > And why then do we also have a field error? It's also just a field with just another color and icon. Why do we have a separate thing for this? Do we need this?Enter a title.
- 2026-12-28, verbatim:
  > And what is with the info tip that is used in 11 places? If the refactor is good, then we shouldn't leave this just because it's used in other places. We should make a proper refactor for all the components. It includes all the components and all the you have left for such reasons. And have you also looked at the resize handle and all other things? What is the progress? Did you log everything I said to you, or did you forget? Did you log all the components I marked and said to you, and did you have some plan to do, or what is the progress?
- 2026-12-28, verbatim:
  > And then also, why do we have a separate key diagram and then a chord diagram, and then these chord symbols, why do we have them? And the weak keys is also very bad, I don't like it. Why do we have this thing?
  > Report your progress properly.
- 2026-12-28, verbatim (answered in chat: logged in fc-parts; it goes, the drawing is passed to the option like an icon):
  > And what is with the option picture component? Did you log this also? Why do we have this?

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

- 2026-12-28, 14:55 (pasted, the second half of the 14:40 ask), verbatim:
  > And then we have a lot of things, like: - just a component for an icon that we use, like the core diagram, although this may be good but also not always - this option picture component for just an icon - I like the Key picker. It looks interesting. We could also improve this, but then we have a lot more other things for picking, like note picker. I don't like this, and then other things that are also very bad - score view, another thing for viewing a score - lazy score view - score mark - loop handle - score paper - another separate thing - phone score paper - page canvas - score title - score credits. Why is score credits also this music? Ludwig van Beethoven then also includes the Bagatelle in A minor. These are two separate things - run summer run version item opening notes is also bad - play bar, another thing, play - player transport is also another bar that has the same things as other bars: music signs, other icons like action bar, rail - I also don't like this rail, how it's done, and why are these rails or sound sidebars also resizable? - Why do we have a separate component like drag handle or head? I don't know whether we have it now, but main proper components with proper functions - Why do we have a component for a back button or a screen header? Maybe this is good, but not always - tool page: what is a tool page? - page failure, maybe, maybe - item action rows, and then we have other things - delete group: what is this? - reorderable list: I don't like how these popovers from the reorderable list appear when I click on the menu button, how this remove button appears, and how the remove popover appears. I don't like this - filter search: I don't like this popover - when I click on the menu, it should be refactored, and these chips should also be refactored, and then another toolbar - ribbon: another ribbon we have here. This should also be refactored, this ribbon - the tool button: I found it. It's called resize handle - we have a separate drag handle. I don't like this. Why do we have these things? These are just components that do nothing. They are useless. We need to refactor all these components.

## Queue (open)

- [ ] [ds-states] One set of states for every control, fewer of them, after Material's states pages (text and pictures)
- [ ] [ds-depth] Shapes, shadows and layers made anew after Material's elevation and shape pages: fewer steps, each with one job
- [ ] [fc-all] Merges found in the count of every component (133 with a page): SongPlayerBar + PhoneSongPlayerBar + PlayerTitle + PlayerTransport into PlayerBar; LazyScoreView into ScoreView; PhoneScorePaper into ScorePaper; RunResults + RunLegend into RunSummary; KeysChecklist into KeyPicker; ActionSearch into SearchWindow; ColourChoice into Choice; PageFailure into StatusMessage; TempoForm + TempoStepper + TempoPopover into one; ControlRow into Field; NoteProgress into LessonRow
- [ ] [fc-chart] SongChartView's grid and lyrics, and ChordDetailsSheet, laid out anew
- [ ] [fc-menus] ActionMenu, Listbox and the rest of the Menus group judged: one menu
- [ ] [fc-corners] Corners that are cut: a chosen cell in a rounded grid (Clefs, Lengths) keeps square corners; KeyDiagram's black keys run over its frame; the Grid's yellow beat runs over the barline
- [ ] [fc-music] One written music with options, engraved and spaced as in the Player and the editor, in place of WrittenMusic, SongPreview, PieceFirstPage, PlayableScore, TappableStaff, NotesExample, PlayableProgression and ChordStaff; a pressed note without blue
- [ ] [fc-covers] PieceCover: better spacing, fewer sizes, real opening bars
- [ ] [fc-palettes] One palette in place of NoteInputKeys, NotesZone, NotationsZone and PaletteSheet; its long rows (tempo and text words) laid out anew
- [ ] [fc-properties] The Properties panel laid out anew
- [ ] [fc-explorers] IntervalExplorer, ChordExplorer, ScaleLayout and ProgressionExplorer are pages: their parts move into the pages and leave the component list
- [ ] [fc-tempo-wait] The tempo popover and the Wait mode prompt laid out anew
- [ ] [fc-nav] The sidebar: the focus mode button and the search button and its window, laid out anew
- [ ] [fc-parts] Parts that do nothing alone leave the component list and fold into what uses them: ScoreMark, ToolButton, BackButton, ScoreTitle, OpeningNotes, RunSummary, DeleteGroup, ItemActionRows, ToolPage, PageFailure, ScreenHeader (each one checked: folded, kept with a reason, or deleted); a playlist page’s header sits 14 px higher than the Songs page’s
- [ ] [fc-score] One Score, in place of ScoreView, LazyScoreView, ScorePaper, PhoneScorePaper, PageCanvas and ScoreTitle; ScoreCredits shows only the credits, never the title
- [ ] [fc-pickers] One picker in the look of KeyPicker (which the owner likes, and which is improved), in place of NotePicker and the other pickers
- [ ] [metronaut] Metronaut's score features researched (preview of the next part first), written into example-data/research, and the good ones queued one by one
  - Built 2026-12-28: the next line shown at the top before the page turns (Player, laptop and phone; exercises).
  - Built 2026-12-28: the cursor glides with the music; Go back returns first to the bar where playing began, then to the start.
  - We have already: count-in heard and seen, speed training, Wait mode, tapped rhythm judged early/late, the weakest
    bars after a run with a loop on them, device latency.
  - Built 2026-12-28: the next line shown in the editor's playback too, repeats followed.
  - Left: a sideways phone that holds one line; a choice between turning and
    scrolling; the weak bars marked on the score itself after a run; early/late shown on the notes, not only in the meter;
    an accompaniment that follows the player's tempo (large, last).
- [ ] [fc-practices] Every component's options checked: ones that say what an action means, that only pass through, that exclude each other, boolean piles, wrappers that do nothing; list first, then fixed family by family
      Found by the audit (each line checked in the code before it is changed):
  - Meaning inside a general part: left: ActionMenu `button="create"`, Row `plays`
  - The place a button stands in overrides the caller's `tone` (ButtonPlaceContext): an explicit tone wins
  - Options that work only together: PlayableScore `fingers`/`names`/`positions`; EditActions `inBar`/`layout` with `phone`; ToolPage `start` with `column`; Piano `within`/`screen`/`least`; Field `bare` ignores `info`/`note`/`error`; Picker's open looks ignore `trigger`
  - Handed by hand though the context knows: ActionMenu `on="row"`, PianoSettings and MidiSettings `surface`
  - Nobody uses: ActionSearch `words`; only on the design site: ControlRow, ExampleFrame, SearchTrigger, SideNav, EmbeddedScreen
  - App features in the kit: PublishedVersionsDialog, AddItemButton
  - Repeated: publish error wording, favourite lookup, keeping the text selection on mouse-down
  - Classes that fight Button (a compact and a stacked size are missing): IntervalTiles, NextChordSheet, ChordBuilder, ChordDialog, SheetSection, ArrangerStrip, TrainerBoard
  - Not taken from the audit: splitting SongPlayerBar, Group, Picker, Piano into more components: the owner wants fewer parts, so those get better options instead
- [ ] [fc-review] Code review of all of packages/ui: bugs, React mistakes, dead code, old names, compatibility code, unused exports; each finding checked, then fixed
      Found by the review of the music parts (each checked in the code before it is fixed):
  - Bugs: fixed and tested on 2026-12-28
    Found by the review of the general parts (each checked in the code before it is fixed):
  - Bugs: fixed and tested on 2026-12-28
  - Files: regionOf repeats scrollerOf
- [ ] [fc-bars] One bar with options, (ActionBar, PlayerTransport, PlayerTitle, PlayBar are gone, 2026-12-28); left: the Ribbon laid out anew
- [ ] [fc-rail] The Rail laid out anew; the side panels have one fixed width and can't be resized
- [ ] [fc-lists] ReorderableList's menu and Remove, and FilterSearch's window and chips, laid out anew
- [ ] [fc-site] The design system's site: reloading shows a grey skeleton, then the logo, then the page; and it lists only real components
- [ ] [sweep-1228d] A fresh look on the phone: Learn, Songs, a song, Practice, Chords, the Player, the editor, Settings
- [ ] [jam-missed] A Jam's missed chord is saved as a wrong one (`jam-run.ts`: a step is only clean, slip or pause), so Practice history says "Wrong notes" where the result said "Missed". Needs a new saved value, which the live app's `isRunStep` refuses: only with a release, not while the loop is on the design system

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
