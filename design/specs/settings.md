# Settings (canvas 128)

Premium for Settings means iOS Settings and memory-palaces' SettingsPage: coloured squares to hunt by, values in grey,
one page per group. Claude's Settings dialog and sidebar, measured: `claude-code-reference.md`; every setting and its
home: `settings-index.md`.

## The rulings as they stand

- **Only what is app-wide** (CLAUDE.md): App (General, Storage and backup), Piano (On-screen piano, MIDI devices),
  Library (Selection toolbar, Swipe actions), Support (User guide, Report a problem, About). Each row has its coloured
  square and its value in grey ("Match system", "Not connected", "Up to date").
- **The account first:** the initial, the name, the email and "Synced 2 min ago" with a green dot.
- **Pictures for visual choices** ("these are very heavy to read"): General's Appearance is three small screens
  (Match system split light and dark, Light, Dark), the chosen one ringed in ink; Language is English | Русский.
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

## History

- Canvas 128 (2026-11-11): Settings drawn on the one canvas, the list, General, and each group's page.
- Loop round 10 (2026-11-13): General's row shows the appearance chosen ("Match system", "Light", "Dark"), as the ruling's grey values; the laptop's tree shows none, its page beside it.
- Built to canvas 128 (2026-11-13, "as the design artifact says and as close as possible"): the list's rows, tiles, small-capital headings and account card as drawn; the laptop's pane is the list itself, its tree removed; General's ringed screens and language buttons.

- Loop round 10 (2026-11-13): built against Settings and SettingsLaptop: General wears the sun, Storage the database, Swipe actions the arrow to a line (User guide and Report a problem keep theirs: the book is a course, the triangle an error); About says Up to date (ru "Актуальна") or Update available, the version on its page; the laptop list stands on its own divider. Kept: the one bar, `ScreenHeader`, on every screen.
- Loop round 10: Selection toolbar and Swipe actions built as the canvas draws the toolbar, iOS's edit list: a row per act with its red − at the start and its handle at the end, Available with green +, Restore defaults on its own (`BarEditor`); the tiles with a − badge on their corner, whose reach overlapped the tile, are gone. Swipe actions keeps the same editor per side (one implementation), where the canvas draws First and Second rows.

## Decided against

From r63 `research-takeaways.md` (removed; `git show f7e9ef0b9:.scratch/r63/plan/research-takeaways.md`):

- Tiny Instrument 21 (app text size, contrast): the system's settings carry them; the score keeps its own text size.
- Tiny Instrument 23 (solfège note names): a Russian-wide change of every note name, checked only in English; left for a ruling.
