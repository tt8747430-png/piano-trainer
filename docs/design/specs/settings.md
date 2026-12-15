# Settings (canvas 128)

Premium for Settings means iOS Settings and memory-palaces' SettingsPage: coloured squares to hunt by, values in grey,
one page per group. Claude's Settings dialog and sidebar, measured: `claude-code-reference.md`; every setting and its
home: `settings-index.md`.

## The rulings as they stand

- **Only what is app-wide** (CLAUDE.md): App (General, Storage and backup), Piano (On-screen piano, MIDI keyboard),
  Library (Selection toolbar, Swipe actions), Support (User guide, Report a problem, About). Each row has its coloured
  square and its value in grey ("Match system", "Not connected", "Up to date").
- **The account first:** the initial, the name, the email and "Synced 2 min ago" with a green dot.
- **Pictures for visual choices** ("these are very heavy to read"): General's Appearance is three small screens
  (Match system split light and dark, Light, Dark), the chosen one ringed in ink; Language is English | Русский.
- **Software update** (General): the status line (its dot: grass up to date, honey a version waiting; the spinner
  while it checks, downloads or restarts) and one act under it. Check for updates reads Checking… and spins for at
  least 900ms, then says Up to date, Update available, Unavailable offline or Check failed. Try again; a version
  waiting makes the act Install and restart, which restarts onto it wherever the learner is. The ink band at the
  foot offers the same version (Later, Update) and spins while it restarts.
- **Middle C (2026-12-09, owner: "add features from the musescore dorico flat sibelius"):** General's Notes holds
  Middle C, C3 · C4 · C5, C4 by default, as Dorico's Preferences › General › Middle C, for a learner whose keyboard
  (Yamaha's C3) or school names the octaves another way. It renames every octave the app shows (the keys' labels, the
  editor's caret line, the Piano sheet's range, a recording's split point, the quiz's note); the engraving and the
  saved music never change.
- **Destructive last, alone, red:** Reset progress at the foot of Storage and backup.
- **Laptop:** the group list in a 372 pane with the account above it, the chosen page beside it in a 704 column.
- **The sidebar's foot is one account row, as Claude's** (owner, 2026-11-05 and 2026-11-17: "the side bar is not done
  like the for example claude sidebar is done"; canvas v392): the learner's picture, name and ⌃⌄; it opens a menu above
  itself: the email, Profile, Settings, Language (its value in grey), Help, then Sign out under a hairline. No gear at
  the foot; Settings stays a page with its groups listed on the left, as Claude's own Settings page. The menu keeps 248
  wide when the sidebar folds to its rail.

- **Every page drawn** (canvas 131): Account holds Editorial access (Role, Preview as learner) for editors and
  administrators, Sync (status, Last synced, Changes pending, Sync now), Sign out (asks) and Delete account (asks,
  typed DELETE). Each explanation is an ⓘ beside its group's heading. The Settings pages keep the app's strings
  word for word; Legal shows the app's Privacy Policy and Terms of Service.

## Decided against

From r63 `research-takeaways.md` (removed; `git show f7e9ef0b9:.scratch/r63/plan/research-takeaways.md`):

- Tiny Instrument 21 (app text size, contrast): the system's settings carry them; the score keeps its own text size.
- Tiny Instrument 23 (solfège note names): a Russian-wide change of every note name, checked only in English; left for a ruling.
  _(Ruled 2026-12-03: not built. A notation-language setting is a feature the owner did not ask for (2026-11-26, "remove
  all the thigns that i didnt asked for"); notes stay letters, as chord symbols write them, and Russian search already
  reads a tonic typed in solfège, `search-palette/model/index-entries.ts`.)_
