# The loop's plan

The loop's state, read from this file and never from a summary. How it runs (asks first, one item a step, commit,
never stop) is the `work-loop` skill; finished items move to `done.md`. The history before 2026-12-17 is in
`piano-data/archive/claude-loop-2026-12-17/`, kept for the record and never read as instructions.

## Now

- Loop: running
- Session: cb71ef1c-a431-4a3f-a34e-ea8b275553ae
- Area: `app`
- Item: The owner's big ask of 2026-12-30, 23:02 (verbatim below)
- Reached: optimize measured (specs/offline.md); slur, dynamic and lasso drags work; critique agent running, its findings come next, then the audit
- Checklist: Recover, space, polish the whole app
- Steps: Recover every forgotten ask (100%); Fix the spacing everywhere (100%); Make components consistent (90%); Check interactions and motion (85%); Reduce and correct the colours (90%); Settle type, hierarchy and words (95%); Critique and audit again (10%); Show the results, then loop on (0%)

## The owner's asks, verbatim (open)

- (2026-12-31) "and all other functions also research" (my reading, said in chat: every function in the Dorico manual compared with our editor: have, partly, missing)
- (2026-12-31) "check also the doricos manuals from the example data folder in downloads or in piano data, and how much left till running the impeccable"
- (2026-12-31) "if needed you can use the browser extension"
- (2026-12-31) "and also check that the palete is like the doricos and has all its features"
- 2026-12-31: "can you run the impeccable skills with the instructions i gave you? just answer my question" (answered in chat: yes, in the order of step 7; not started yet for this plan, no starting scores saved)
- 2026-12-31: "what were my forgotten" (answered in chat: the list of forgotten asks, finished, open and the owner's to decide)

- **2026-12-30, 23:02, the plan in hand** (screenshots: `piano-data/example-data/owner-feedback/2026-12-30/`), verbatim:

  > Find everything I asked for that was forgotten, fix the spacing across all components, then improve the whole app: every component, screen, feature, interaction and animation. When that is done, continue in a loop until I write "stop".
  >
  > Screenshots (30 Dec). Copy them into the project's reference folder first, because they are in a temporary folder:
  >
  > - '/var/folders/c9/srhdn4pn1d79rfxldrl2bjkc0000gn/T/TemporaryItems/NSIRD_screencaptureui_jmccio/Screenshot 2026-12-30 at 22.43.30.png' (AccompanimentSettings)
  > - '/var/folders/c9/srhdn4pn1d79rfxldrl2bjkc0000gn/T/TemporaryItems/NSIRD_screencaptureui_VO5i3B/Screenshot 2026-12-30 at 22.44.34.png' (Choice)
  >
  > ## Before starting
  >
  > - Finish or safely park the current item in .claude/loop/plan.md, then add this whole message to the plan word for word.
  > - Load piano-way, work-loop, piano-ui and modern-web-guidance. Where a general design skill disagrees with piano-ui or my earlier decisions, those win.
  > - Show the whole plan as a checklist with percentages and keep it current.
  >
  > ## 1. Recover my forgotten feedback
  >
  > - Read all my messages from the last day and earlier days: session transcripts, plan.md, done.md, and the review files in .claude/loop.
  > - Look closely at my asks from 28 Dec. Many are still under "open" in the plan, but the queue has no items for them. They include:
  >   - pickers and steppers: popovers wider than their control, strange spacing, the plus and minus buttons
  >   - the Properties panel, and side panels that can be resized and minimized
  >   - focus rings that are cut off or do not follow rounded corners
  >   - the ribbon and its pinned state, drag handles, block borders and the style pop-up in the text editor
  >   - hovering over notes and lessons, and empty or badly placed space around them
  >   - song previews and covers, the search button, the focus mode button, navigation
  >   - duplicate or unclear components: dialogs, keyboards, song bars, diagrams, info tips, explorers
  >   - Metronaut's preview of the next part
  > - Check each ask in the running app and in the code. A note saying "done" is not proof.
  > - Make one table: my words, the date, done / partly / not done, and the evidence. Queue everything unfinished and do it first.
  > - If two of my asks contradict each other, name both, follow the latest one and continue. Never remove a feature unless you can quote me asking for it.
  >
  > ## 2. Fix the spacing everywhere
  >
  > - List every component on /docs/design-system and every app screen, and tick each one off. The screenshots are only examples.
  > - Problems visible in them:
  >   - it is unclear which label belongs to which control or group ("Pattern", "First chord's inversion")
  >   - hovered and selected sidebar items touch
  >   - text in neighbouring rows starts at different left edges
  >   - a leftover divider sits above the selected "Left hand" row
  >   - the "field" and "multiple" switches are far from their labels
  > - Use only the spacing scale: 4, 8, 12, 16, 24, 32, 48 px. The code also uses gap-0.5, 1.5, 2.5, 3.5, 5, 7 and 10, and similar paddings. Replace each one, or give the reason it must stay, such as optical alignment.
  > - The space between groups must be clearly larger than inside a group, about twice as large.
  > - Check padding inside controls, icon to text, label to control, rows, cards, section gaps, page edges, sheets and popovers.
  > - Align edges and baselines. No near-misses, cards inside cards, pointless empty areas or doubled dividers.
  > - Measure with design-review's lines.mjs and shots.mjs as well as looking. Fix the shared component or token, then check every place that uses it.
  > - Repeat the full pass until it finds nothing new.
  >
  > ## 3. Components and consistency
  >
  > - One component per job. Merge duplicates, remove unused options and leftovers, and give unclear components clear names.
  > - The same kind of thing looks and behaves the same everywhere: chosen, hover, disabled, error, loading, empty.
  > - Compare all the ways "chosen" is shown now (solid blue segments, solid chips, tinted rows). Keep a difference only if it has a reason.
  > - Test with difficult content: long names, long Russian words, one item, hundreds of items, no items, errors, offline.
  >
  > ## 4. Interactions, hover and animation
  >
  > - Check rest, hover, pressed, keyboard focus, chosen, disabled and loading on everything that can be used.
  > - For each hover effect and animation, decide keep, add, change or remove, with the reason. Motion must answer an action or show where something came from, never decorate.
  > - Hover: the whole clickable area reacts, including the space around an info button. Things that cannot be clicked do not react. Nothing important is available only on hover, since phones have none.
  > - Use the shared press and hover styles, durations and curve. Find components that have their own.
  > - Check popovers and menus: size, position, opening direction near the screen edge, arrow direction, closing, and where focus returns.
  > - Check touch targets, dragging, swiping, sheets, keyboard shortcuts and reduced motion.
  > - Record a video of anything where motion or a flow matters, and check it for jumps and dropped frames.
  >
  > ## 5. Colors
  >
  > - Are we using too many colors, or using them incorrectly? There are about 95 color roles in the light theme. For each, list its meaning, where it is used, and keep / merge / remove.
  > - Blue acts, yellow plays, green is learned, red is wrong. One color never has two meanings, and color is never the only sign.
  > - Check whether purple, orange, sky, coral and the solid tints have a real purpose, or only decorate.
  > - No fixed color values where a token exists. Leave real exceptions, such as other companies' logos and exported scores.
  > - Check contrast in light, dark and high contrast.
  >
  > ## 6. Typography and hierarchy
  >
  > - Each screen has one clear subject and one main action. Quiet the rest instead of making the subject louder.
  > - Give every text size and weight a clear role, and remove sizes that are nearly the same. Check whether the very large and screen-width-based sizes are needed.
  > - Check line length, line height, wrapping, cut-off text, and numbers that shift when they change.
  > - Check the words too: clear, short, the musician's word, natural in both English and Russian.
  >
  > ## 7. Run the /impeccable commands
  >
  > Use them as the method for steps 2-6, area by area, not as a separate second round of work:
  >
  > 1. Find: critique, audit. Save the scores and findings as the starting point.
  > 2. Simplify and structure: distill, then layout, then adapt for phone, tablet and laptop.
  > 3. Refine: typeset, colorize, animate, clarify. Here colorize means correcting and reducing colors, not adding more.
  > 4. Make it solid: harden for errors and edge cases, optimize for speed. Measure before and after.
  > 5. Finish: polish, then critique and audit again and compare with the start.
  >
  > Also use:
  >
  > - no-ai-design-slop for anything generic or AI-made
  > - improve-animations and emil-design-eng for motion
  > - make-interfaces-feel-better for small details
  > - break-ui for difficult content
  > - mobile-native and apple-design for phones and gestures
  > - research and Mobbin for how good reference apps solve the same problem
  >
  > Reviews can run in parallel. Edits can run in parallel only when they touch different files; shared components and tokens are changed first, by one agent.
  >
  > ## 8. Check every change
  >
  > - Look at it in a real browser on phone and laptop, in light and dark, in English and Russian. Also check tablet when the layout changes.
  > - Take before and after screenshots. If it is not clearly better, improve it again or undo it.
  > - Run the change's own test. For a bug, write the failing test first.
  > - Commit each task separately. Do not push to main or release unless I ask.
  >
  > ## This part is done when
  >
  > - every forgotten ask is finished, or listed with the reason it cannot be
  > - every component and screen on the list has been checked, and a last full spacing pass finds nothing new
  > - every color, hover effect and animation has a reason to exist
  > - the second critique and audit have no serious findings left
  >
  > Then show me what changed, before and after screenshots, scores before and after, and what is still open. Continue straight into the loop in the same turn.
  >
  > ## 9. The loop
  >
  > Each round:
  >
  > 1. New messages from me go into the plan word for word and are done first.
  > 2. Take the most important open item. If the queue is empty, take the next area and look at it as if for the first time:
  >    - design system components
  >    - Songs, search and the public library
  >    - the player and practice
  >    - the score editor
  >    - lessons, courses and exercises
  >    - chords, scales, progressions and the other tools
  >    - profile, settings, groups and sign-in
  >    - admin pages
  > 3. Use the area like a real musician, from start to finish: find a song, play it, practise a hard part, edit a score, take a lesson. Open every menu, sheet and state. Note whatever is slow, confusing, ugly, broken or missing.
  > 4. Compare with the best reference app for that area. Add improvements that help a musician, not features for their own sake.
  > 5. Order the findings: broken, then confusing, then inconsistent, then unpolished. Fix them with the matching skill, at the cause.
  > 6. Check as in step 8, commit, update the plan, and start the next round.
  >
  > Loop rules:
  >
  > - Fix real problems you can point to. Do not change things only to have changed something, or reverse my decisions.
  > - When the same problem appears a second time, fix it at the source and add a check or rule so it cannot return.
  > - After all areas, start again with a stricter eye and check that earlier fixes caused no new problems.
  > - Do not wait for my answer. Decide, continue, and list questions in the plan. Ask first only about security, secrets, accounts, hosting, or deleting data.
  > - After each full pass, give me a short report and keep going: fixed, still open, next.

- (2026-12-28, 19:40) "And also refactor everything from the reviews that needs to be refactored properly, without these strange excuses to not refactor something."
- (2026-12-28, 19:30) "Also add to the plan checklist to call at least 3 up to 5 code reviews for the whole UI package and all the other packages, components and such things, and all the design system"
- (2026-12-28, 19:10, with four screenshots: Toolbar, MusicPicker's note wheel, SongChartView twice) "So take my prompt and structure everything, log everything I said, improve it, and don't forget anything , And report your progress.: Why do we have a lazy score view and a score view?[Image #32] [Image #33] And also look at this music picker. The toolbar has a bug, music picker, and also I don't like this music picker when picking a key note. It looks very strange, like in this image I gave you. Improve the music picker and all of its UI. Denote the key pika, major and minor looks better. And also these things, white and black alternating things, look very bad. And why does the score title have a title and a subtitle in it, in one component? Aren't they separate things?This is not just a field. Why do we have a separate thing for it?And the same for the score credits component. Isn't it just a field, a text field?And what is with this pattern role and take role? Aren't they the same?And the cover fields are... don't we already have such things, similar things?like thisItem picture and the opening notes, aren't they the same thing? And don't we already have such things?Good to have a slider and then a mixer slider, separate thing And what About the music and icons and music signs. and improve all the features from the rail, like double clicking this resize handle and all other things. These small interactions, cool interactions and features. About this page section component, do we need it? We have a player bar and then a song player bar. And what about Playable score and score view and lazy score view. don't like these dotted notes traces, how this is made. Refactor all such things. I mean from the palette. And any other places from the components.And the properties panel doesn't work in the design system. And what are with this practice calendar? No, the settings list, settings screen, wait mode, prompt. And also the piano is not very clear. The piano component is still not very clear in how it's done. Improve its styles, its dependencies, its interfaces. Improve it, and also how hands work on the piano. It's not very understandable that hands work only on the 3D piano, and why don't they work on the 2D piano, and how can we disable the hands, and how can we not show the hands, and just have a 3D piano and only the notes, and all such features and things should be considered. And also research more what the features are, what we should do, what colors we can improve, and so on. And what about the written music? Why do we still have this? Aren't all the scores merged, or did you not get to this still? Also all other things from the prompt. And also these playable progressions.Piece and the piece cover. It's this, like these icons and all other things. It's another duplicate thing.And I don't like this song preview. Do we need this? Improve, refactor, merge.And this song chart view is also not very good, and thisAnd this grid view is still not very good. Look at the image I gave you, and also refactor and improve styles and fix everything. [Image #34] [Image #35] And what is with this song print view? Do we also need it? And I don't like how these tabs in the score editor or score player work. You should research more how Dorico does it and how we open a tab or close a tab, or how we view a full score and such things."
- (2026-12-28) "Do the agents use so much memory?" → answered in chat: the agents run inside Claude Code; servers, test browsers and type checks are the heavy part

- (2026-12-28) "Why does it take so long? Can you use more agents or something like that, or other things to improve the speed, and proper models and effort and so on? Check how the superpowers work. Superpowers, orchestration and other things." → parallel agents by files, checks once per merge

- (2026-12-28) "Don't you have this, what's it called, report progress percentage, and make proper reporting of the whole plan?" → a checklist of the whole plan

- (2026-12-28) "Hi, report your progress." (answered in chat)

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

- [x] [crit-F4] P2: speaker icon means both Playback options and Audio in the Player
- [x] [crit-F8] P2: right answer key is blue, not green with a tick
- [ ] [crit2-2] P1: practising a beginner's song does not ask for its tune: one melody staff + a generated pattern puts chords
  in the right hand (Hot Cross Buns, Wait and Easy; about 34 of 157 pieces). "Original" names a generated accompaniment.
- [ ] [crit2-3] P1: the first lessons teach the keys without showing them; a question's keyboard prints its answer (C4, C5).
  The lesson texts are published content (owner's yes); hiding key names while a question is open is the app's.
- [ ] [crit2-4] P2: the four practice modes are not explained where they are chosen; the phone's bar does not name the mode.
- [ ] [crit2-5] P2: a clean exercise result has no Next key.
- [ ] [crit2-6] P2: a lesson read to its end with questions unanswered says nothing about why it is not learned.
- [ ] [crit2-7] P2: a Russian exercise title loses its key on a phone.
- [ ] [crit2-8] P2: phone editor and player rely on icons without words.
- [ ] [crit2-9] P3: lesson "1 of 11" beside "0 of 13 learned"; interval buttons' number is not named; Explore has no shortcut
  listed; "New personal best" on a first attempt; Russian lesson texts say «буква» (published text: owner's yes).
- [ ] [crit-F9] P2: lesson 1 shows a staff before it is taught (published text: owner's yes needed)
- [ ] [covers-ready] P2: draw the built-in songs' and courses' covers when the app is built and ship them as pictures, so a
  first visit on a slow phone does not wait for the whole engraver (22 s at 1.6 Mbit, 3.5 s at 10 Mbit; measured
  2026-12-31, `specs/offline.md`). Keep one drawing code: the build runs the same `opening-picture`.
- [ ] [crit-F10] P2: lesson 1 shows P8, semitones, consonance
- [x] [crit-F11] P2: Playback options: practice settings first, the rest folded
- [ ] [crit-F12] P2: songs have no level to filter by
- [x] [dorico-tie] tying drops the second note's articulations and word (kept: Dorico gives a tied note the first note's settings; ruling in score-editor.md)
- [ ] [dorico-15] the 15 worth building, in order, then the rest of the list: ../piano-data/example-data/research/dorico/piano-trainer-comparison/DORICO_6_2_FUNCTIONS.md (read the manual's pages first where a chapter was judged by headings)
- [x] [audit-h1] P3: the Player's Versions h2 comes before the page's h1 (kept: the side panel is read before the page, and no level is skipped)
- [ ] [audit-songs-dom] P3: laptop /songs builds 3,952 nodes, a 555 ms task in the dev build: measure in a real build
- [x] [crit-F18] P3: level rows on a laptop show no sign that they open
- [x] [crit-F19] P3: songs and playlists in opposite order on phone and laptop (kept: the laptop table has no end, so it comes last)
- [x] [crit-F20] P3: table sorted by last played though nothing was (kept: the arrow names the order in use; the first song played goes to the top)
- [x] [crit-F22] P3: Not set rows on built-in songs (kept: each row is where that detail is filled in)
- [x] [crit-F23] P3: note icon used for Practice
- [x] [crit-F25] P3: Up to date used for two things
- [x] [crit-F26] P3: ru Silent bars
- [ ] [crit-F27] P3: Songs to learn: en and ru differ
- [ ] [frame-pictures] OWNER TO DECIDE: pictures on a page (Dorico's graphics frames). They need file storage for learners' pictures, and pictures in public songs would be public. Recommendation: a private Supabase bucket per learner, pictures left out of public songs at first.
- [ ] [asks-c-ask] (for the owner) Magnetic Layout: Verovio cannot switch placement off. "Dotted notes traces" (28 Dec 19:10): the dotted key, or the dotted staff lines behind the palette's signs? Should two movements share music?

- [ ] [review-1-37] The owner's to answer: should Notice get an orange "warning" look (the spec rules it, nothing uses it), or does the ruling go?
- [ ] [explore-key] (for the owner) The published "Fantaisie-Impromptu in C♯ Minor" still says E major: it was published on 2026-11-01, before imports read the key from the title (c9ab95c51). Publishing it again from a fresh import corrects it; the public row is not changed without the owner's word
- [ ] [jam-missed] A Jam's missed chord is saved as a wrong one (`jam-run.ts`: a step is only clean, slip or pause), so Practice history says "Wrong notes" where the result said "Missed". Needs a new saved value, which the live app's `isRunStep` refuses: only with a release, not while the loop is on the design system
- [ ] [release-texts] Only with a release, since the live app reads the same rows: `privacy` sections/4 says Settings › Account › Privacy, now Settings › Privacy; `guide` sections/0/steps/0 says "Filters", now the Key button; `terms` sections/4 credits the Noto fonts, Geist (its licence) to be added; of the Noto fonts only Noto Music still ships. The same section credits the hands to Amazon's WebXR model, but MakeHuman's (CC0) are used. The About page's credits list (`credits`) needs Geist and Geist Mono in place of Noto Sans and Noto Serif. En and ru.
- [ ] [release-chords] Only with a release: a bar whose first chord symbol comes later is saved as `_@2-F@2` (eb44461be); the live app cannot open a song that has one until it is released, as with the short caesura.
- [ ] [release-dividers] Only with a release: the database's `piece` schema has no `systemDividers` (added to the app on 2026-12-28), so publishing a built-in song that uses system dividers is refused. `npm run content -- schemas <migration.sql>` writes the schema; the 13 other kinds match the migrations. Not before, since the live app's own strict schema cannot read such a song.
- [ ] [lesson-asks] (for the owner: published lesson texts) Two questions ask for two chords but take only the second, so playing both as asked says "Not quite". Recommended: `sixteen-weeks`: "Today’s technique block in G: play the G major chord in first inversion." / «Технический блок в соль: сыграйте секстаккорд соль мажора.»; `pedal-change`: "C is still sounding. Play F, and change the pedal just after it." / «Ещё звучит C. Сыграйте F и смените педаль сразу после него.» And a shell voicing is «шелл» in `voicings` but «основа» in `minor-two-five-levels`: one word.
- [ ] [old-bar-files] The owner's to delete: `src/widgets/player/ui/ScoreBar.tsx` and `src/pages/score-editor/ui/EditorHeader.tsx` have no users since 2026-12-29; the safety check refused their removal. With them go the `score-bar` utility in `theme.css`, the `score-bar` button place and the export in `src/widgets/player/index.ts`.

## Parked

- Postponed on the owner's word (2026-12-18): the other 153 choir songs and the alto "O noapte sfântă".
- Ruled out for now: falling notes, mode guides, Harmonise a melody note, a Verovio fork, our own engraver, share-alike sources.
- Small leftovers found when the old plans were removed (2026-12-27): a shared playlist still writes a personal song as `kind: 'own'` (needs a migration, `content-model.md`); `LOWER_TAILS` and `onRaisedDegree` in `src/shared/lib/music/numerals.ts` are still written by hand; the old canvas kit has colours typed into its boards and private names shared between modules (goes with the old look); the choir score builder's refactor (its README). What the score editor, lessons and practice still lack is under "Not built yet" in their specs.
