# UI and mockups

How a screen gets built, and how a question for the owner gets drawn. The look is the tokens in `src/styles/` and
[SKILL.md](../SKILL.md)'s Overrides; how the owner works and decides is `piano-way`.

## Building a screen

1. **Read the examples first.** Look at the examples before refactoring any control, component or page. The `research` skill runs this lookup:
   - find the thing by file name in `piano-data/example-data/reference-apps/`
     (`ls ../piano-data/example-data/reference-apps/*/ | grep -i <word>`: members, settings, folder, sheet, menu,
     toolbar, picker), and open every match;
   - **the research** (`piano-data/example-data/research/`, its `README.md` and each app's `INDEX.md`) holds what was
     read out of the apps themselves, each claim marked exact or inferred; a control, flow, timing or default is taken
     from there first. Dorico and Flat come first and are looked at most; `piano-chords-and-scales-app` is welcome for
     any screen; `music-theory-book-app` is for its learning content only, never a UI example. The app's own old
     screens are never an example;
   - **Mobbin** is the screenshot library for shipped apps: load `search`, then `search_screens`
     and `search_flows` by the screen's kind and the app's kind ("music learning app sign in screen"), look at the
     images, cite each by its `mobbin_url`. Search the web for more screenshots of the same control.
     Cite what was looked at.
2. **Look at it today:** shoot the current screen before changing it. **Question every part of it** (`piano-way`):
   what is drawn today is a draft, never the spec. List each page, section, tab, control and line of text; remove,
   merge or move what fails in the same turn, say what went and why, and polish only what survives. Across the app,
   look for two pages that show the same thing (a key's facts on Scales and on the Circle of fifths, a chord's tiles
   on Chords and on Scales), a page that only repeats a section of another, a tab or page that could be a section of
   its parent, the same act reachable two ways. One home is kept for each thing; the others link to it or go.
3. **Load `impeccable`:** `.claude/skills/impeccable/scripts/impeccable context --target <path>` once a session, then
   the command's reference, and `.claude/skills/impeccable/reference/craft-floor.md` right before the first edit (its
   floor lets blur, clip-path, mask and shadow animate; here they do not). Our screens are Operate; lessons and How to
   use are Read.
4. **Design in four phases, each checked before the next**:
   1. **Sketch:** the flow before any screen: which pages, what each is for (one line), its parts in order of
      relevance, and every link between pages (where Back goes, what opens what). No look yet.
   2. **Wireframe:** the structure at the real device sizes, no colour and no words: `design-review`'s `lines.mjs`
      with `WIRE=1` draws a board as grey boxes. Judge one focal point, groups by proximity, edges, the frame shared
      with sibling pages, what floats. A screen that does not read as boxes will not read in colour.
   3. **Mockup:** the look on that structure: the tokens, real songs and labels, both themes; `design-review` runs on
      it.
   4. **Prototype:** every tap works on the canvas (sheets, menus, states, Undo), then the two passes; only then is
      it ported.

   Each phase is held to the five E's (effective, efficient, engaging, error tolerant, easy to learn) and
   `design-review`'s laws. A change to an existing board starts at the phase it touches: a moved section is a
   wireframe change, a colour a mockup change.

5. **Build what the board's code draws** (`piano-way`, design first, then the port): read the board's generator in
   `piano-data/design/canvas/` and its kit helpers (`kit/parts.py`, `kit/tokens.py`), then `packages/ui/src/index.ts`.
6. **Every state:** loading, empty, error, offline; every control's hover, focus, disabled.
7. **Both languages,** in the musician's terms, the Russian written rather than translated word for word.
8. **Two passes** (`design-review`), each with an `impeccable` check of the page (`critique` or `audit`, then again
   after the fixes), page by page as it is built, never only at the round's end.

## Rules for every screen

**Placement**

- **Every element answers two questions: why is it here, and why is it placed here**. A part with no answer to the first goes; a place with no answer to the second moves beside
  what it acts on or names (the version capsule beside the song's name, as Flat's bar), never centred, spread or set
  apart only to fill a bar or balance a row.
- **Before moving or placing anything, ask why, and check it against the examples**: answer before building: why this place; which screenshot or reference app shows it
  there (the owner's own images first, then `piano-data`, then Mobbin), quoted by file; which guideline agrees. A
  general rule never beats a concrete example: if Flat shows "✎ Edit ▾" in the title's group, it goes there, not
  at the bar's far end by a generic platform rule. No example and no reason: the element stays where it was.
- **Nothing the owner did not ask for**: a part stays when a ruling asked for it or the page cannot work without it. A feature drawn on
  our own initiative, a line that repeats what is beside it (a name over a staff the pickers name, credits printed
  twice, "Lesson n" under a numbered spine), or a second home for another page's job goes.

**Actions**

- One way to each action. Adding a direct way removes the old one.
- A screen's own actions go in its bar. **What creates or adds floats**: the + on a library, and a detail
  page's one act (Add to my library, Open in my library) as the honey floating action at the bottom right. One
  floating action per screen (Material 3: "Don't display multiple FABs on a single screen"); any other act sits on what
  it acts on (Play at the head of the music it plays). Never two acts of different weight in one box in the content.
  One gear per screen, Edit beside the title.
- Creating anything is a New sheet: a name, a few properties, one Create at the foot.
- In a list of people or things, Add is the list's last row, and a folded list's "Show all n ›" is a quiet link under
  the card, below Add; a row's own acts sit behind its ···; the loss of the whole thing is its own
  card at the page's foot (Noji's Participants and deck settings). Never a New field inline above a
  list, nor loose Add or Delete links.
- Reorder by dragging a handle, by mouse and held finger, never Move up or Move down.
- Menu items are short ("Remove"); the menu's label names the thing.
- **A ··· opens a menu at its button,** on a phone as on a laptop: below the
  button, or above when the screen ends first. No title, no Done, no Cancel; the loss last, in crimson, after a
  hairline; a tap outside closes it. Never a bottom sheet, never a centred dialog, never a menu of one item. What a
  laptop shows centred is only a form (New song, New playlist), a question about a loss that cannot be undone
  (`ConfirmDialog`), or Settings, which on a laptop is a dialog over the page as claude.ai's; a
  phone sheet never becomes a centred dialog on a laptop by itself.
- **Every list of the learner's things has Select**: the library, a playlist, Archive, Trash, Your lessons. Select in the bar (Cancel while on,
  the bar's title "n selected"), a checkbox leading each row, the floating glass selection bar at the foot with the
  acts on what is picked, or on all when nothing is (Apple Photos' Recently Deleted: Recover All, Delete All). A bulk
  act is Select's, never a button of its own in the bar; a row carries no act button beside its ···.
- Undo instead of asking ([craft-details.md](craft-details.md), Loss and Framing).
- One icon, one meaning, app-wide: check what the thing wears elsewhere before choosing. Two acts kept together get
  two distinct icons.
- A control sits beside what it changes; groups are closer inside than apart.
- Ordered by relevance: what the learner came for first, the rarely used and the dangerous last and apart.
- Show only what works here. A control whose effect cannot be seen or heard is wrong.

**Layout**

- Every bar and floating button is glass; a bar has no band or line. Glass never goes on content.
- Phone and desktop have the same features, text and layout logic.
- Nothing hangs under a bar: a status or language goes in the bar or its menu.
- Floating things float, reserve no space, and auto-hide reliably. **The scroll's end clears them:** at the last scroll
  position nothing readable or tappable lies under a floating action (Material 3, FAB placement; iOS content
  insets); a place with the tab bar and a + ends its column 176 above the screen's foot.
- **No control reserves space it does not use**: a page's column starts on the 16 gutter
  on a phone (the bar's 12 inset plus the glass's own 4), and the first content stands 8–16 under the bar. A handle,
  ···, number or check that shows only in one mode is drawn over its block when wanted (the selected block's grip and
  ··· float at its top right, glass, as Notion and Craft on iOS), never as a margin kept empty in every mode.
  Entering Edit moves nothing. `lines.mjs` fails a column that starts further in with nothing in the band at its left,
  and a bare band under the bar.
- **The page has one focus, and what floats is centred on it**: the main content (the scale, the interval, the chord, the
  progression) is one centred column that leads the page; what follows from it reads after it in the same column,
  never as a rival column beside it. A floating bar of the page's controls is centred on that column. A sidebar of
  the app's places is not content.
- Nothing traps a click. Controls never jump between modes or on entering Select.
- Rows and grids stay even on wide screens. A card's hover never hides a button inside it.
- Nothing is cut: titles wrap to two lines; rows in a rounded card keep its corners.
- The phone's tab bar shows on the four places alone and hides on what they open and under the keyboard. A selection's
  bar takes its slot.
- Fill the screen and calm the page: no half-empty laptop screens, no 6,000px pages; fold with a summary, "Show all n".
- Tabs never make a page's header taller than other pages'.

**Words**

- Explanations go in ⓘ popups, never under a control.
- Real musical language, checked against `piano-data/example-data/books`, Flat and Dorico. A name is the musician's
  term, never a paraphrase: Chromatically, Circle of fifths, Diatonically, Wait mode, Hands together; never "up by half
  steps", "round the circle", "through the key of", "waits for you". An option carries no explanation line; at most an
  example of its music (C D♭ D E♭ …) or an ⓘ. A source is named as the musician names it ("Hanon", "Barry Harris").
- No hardcoded text on the score, no labels the learner did not write.

**The score**

- Everything printed is editable where it prints.
- Remove UI the score makes redundant: a tap on the staff picks the staff.
- Selection is tight to the notes, the same in every layout and in both modes, and never picks empty space.
- The playhead is one line across the staves in sight.
- Staves are plain staves: add, remove, name, hide.
- Strips and diagrams animate and swipe on their own; the page never moves. Tapping a chord moves the cursor; it opens
  no dialog. No flash of the other layout.

## Mockups

The owner decides by seeing. "I need more context how it will look like" means the mockup was missing or too small. A
question about a screen is always a drawing of that screen.

### What a mockup is

One canvas holds every place (v15): The ideal Piano Trainer, built by `piano-data/design/canvas/index.py` from the kit
(`kit/parts.py`, `kit/tokens.py`). Each area is a page of it, every page and option of that area drawn on it; a place drawn
elsewhere is merged in, never left in a canvas of its own. On each area's page, two rows: the flow's phone boards in
order, then the laptop boards. The canvas draws Day only (owner, 2026-11-16: "remove all the night versions").

- **The whole screen, never the control alone:** bar, toolbar, content, floating actions, tab bar.
- **Phone and laptop** for every option (frames in `piano-data/design/devices/`): the phone is the owner's iPhone 17
  Pro, 402×874, the screen at 24,23 in its 450×920 frame (`iphone-17-pro.png`); the laptop the owner's MacBook Air,
  the 1710-wide page (`macbook-air.png`, `safari-light.png`, `safari-dark.png`). The 393×852 phone is a check, not a
  board; Safari's floating bottom bar is drawn only where a question depends on the browser's bars.
- **Real parts:** the tokens from `packages/tokens/tokens.json` (as `tokens.css`'s CSS variables), Iowan Old Style and Instrument Sans, the
  app's real 44px sizes, corners, icons and honey. It must read as our app.
- **Real content:** a real song, real chords, the exact English label each control will carry; checked in English
  only. No lorem ipsum, no "Hymn 1", no internal names.
- **Day only** on the canvas; Night is checked in the app, never drawn. Options the owner settles by eye are drawn
  side by side, labelled A and B.
- **What does not change** is drawn too, so the owner sees the option in place.

### Each question

Numbered, so the owner can answer "1. yes 2. …", in this order:

1. **Where:** the screen and route.
2. **What changes for the learner,** in their words.
3. **The options, drawn.**
4. **Your recommendation and why,** naming the reference it comes from.
5. **A feedback box,** one per page, kept in the artifact, so the owner writes in the order they scroll.

### Making it

1. Read the artifact server's `guide` (pages and design topics); feedback boxes need saved state, so read its
   capabilities first.
2. Read tokens from `packages/tokens/tokens.json`; shoot the real screen to know what it does today. A port runs the other
   way: from the board's code to the app, never from the app's look to the board.
3. Publish to the one canvas and give the link; every later turn updates it, keeping its URL.

### Testing a mockup twice

A broken drawing wastes the owner's time as much as a broken screen.

- **Check 1, the render:** open it at 402 and 1710 wide (and the 393 check), by Day. Nothing overflows, every
  frame shows its whole screen, every font loaded, every toggle and box works.
- **Check 2, as the owner:** read it from the top with no context from this session. Can each question be answered from
  the page alone? Does each option look like our app beside a real screenshot? Is any word internal? Does any option
  break a rule here or an earlier ruling? Is the difference between options visible at a glance?

Each check includes an `impeccable critique` of the mockup itself. A change after Check 2 means running it again.

### Reading the answers

| The owner says                              | Do                                                |
| ------------------------------------------- | ------------------------------------------------- |
| "yes", "yes maybe"                          | build it, refined by best practice                |
| "maybe"                                     | recommend and decide                              |
| "use proper decision"                       | research, decide, log the ruling                  |
| "I don't like neither"                      | new options, drawn                                |
| "I need more context", "I don't understand" | redraw with the whole screen and ask again        |
| "continue without my feedback"              | apply the same patterns to the pages they skipped |

Read all of it, apply it, answer each comment in the artifact, and keep it current. The answer becomes the item's
spec, in the owner's words where they gave words. In a loop, follow the `work-loop` skill.
