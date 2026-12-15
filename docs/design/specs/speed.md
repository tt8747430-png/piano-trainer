# Speed: responsive as Linear

The owner, 2026-12-10: "i want to improve our app architecture to be more responsive like the linear did" and "i also
mean the thing where they talk about the almost no loading time and very quick responsivenes".

Sources: Dennis Brotzky, "How's Linear so fast? A technical breakdown" (performance.dev, 2026-05-03);
github.com/wzhudev/reverse-linear-sync-engine; Tuomas Artman, "Unexpected benefits of going local-first" (Local-First
Conf); Behind the Products: Linear.

## The rulings as they stand

- **The network is never waited on for what is on the device.** Every store is local (`createSavedStore`); a change
  shows at once; the cloud is a sync target (`shared/lib/sync`), never asked before a screen paints. Sign-in is
  checked in the background: startup awaits only IndexedDB's kept content and the saved language.
- **Saves leave the tap's frame** (2026-12-10): a store's save is coalesced and written 150 ms later, at once on
  `pagehide` or when the page hides; a read sees the waiting save (`saved-store.ts`, `saveNow`).
- **First paint ships the least code.** Only the learner's language loads before render (`localeReady`); a route's code
  is fetched on intent and the tabs' roots, the Player and the editor at idle 1.5 s after the first screen resolves
  (`router.tsx`, `FIRST_TAPS`); the service worker precaches every script; the text font is preloaded with
  `crossorigin` (`vite.config.ts`, `preloadFonts`); Vite's `modulepreload` fetches the entry's imports in parallel.
- **The page is themed before any script or stylesheet** (2026-12-10): `#theme-boot` reads the settings' version
  (77; `theme-boot.test.ts` holds it to `SETTINGS_VERSION`) and `#page-boot` paints the page's colour for that theme
  inline (`vite.config.ts`, `themeColorMeta`), so Dark never flashes light.
- **Render first, sign in second** (2026-12-10): the backend's client (`lazyBackend`) and the content check wait for
  the first screen to resolve plus 1 s (`main.tsx`), so neither takes the network from the first screen. Cold load
  at 1.6 Mb/s, 150 ms, CPU ×4: 1.31 MB before the first heading, now 1.18 MB.
- **Motion is quick and asymmetric:** a hover highlight appears at once and fades over 150 ms (`hover:duration-0`,
  `choice`); only `transform` and `opacity` move; popovers grow from their trigger.
- **Every icon-only control names itself** in the kit's tooltip (`HoverTips`): 400 ms first, the next at once.

## Measured (production build, gzipped scripts before the first paint)

| Date       | Change                                                | First paint |
| ---------- | ----------------------------------------------------- | ----------- |
| 2026-12-10 | before                                                | 588 KB      |
| 2026-12-10 | Russian split out of the entry                        | 515 KB      |
| 2026-12-10 | (other changes since)                                 | 506 KB      |
| 2026-12-10 | Settings dialog and shortcuts help loaded when opened | 501 KB      |

What remains in the first paint, uncompressed source by folder: English translations 196 KB, `shared/lib/music`
187 KB, the built-in songs `entities/piece/content` 128 KB, `entities/piece/model` 117 KB, `arrangement` 64 KB,
`schedule` 57 KB, the audio port 55 KB; packages: Base UI 751 KB, react-dom 620 KB, the router 221 KB.

Not done: one chunk per package (2026-12-10, measured): the first paint grew from 515 KB to 541 KB gzipped, as each
package's chunk carries the parts only later screens use (Base UI's whole set); Rolldown's own split stays.

Not done: English by namespace (2026-12-10). The 65 KB gzipped of English splits badly: `editor` is read by
`shared/ui` and the Player, `account` by the run results, `admin` by Settings; only `quiz`, `legal` and part of
`admin` (about 8 KB) could wait for their routes, not worth a loader on each.

The entry itself (124 KB gzipped) is React DOM's 612 KB of source with the router, the audio port (39 KB) and the
nav; nothing in it is worth a split.

Dialogs opened on demand load with their screens (2026-12-10): the Settings dialog comes from the settings screens'
chunk the host already waits for (`SettingsDialogHost`, `settings-screens.ts`), and the shortcuts help's card and sheet
from their own chunk on the first `?` (`ShortcutsPanel`, `React.lazy`).

Measured 2026-12-10 for the two items below, real gzipped chunks rather than source size: the built-in songs' chunk is
27 KB of the 506 KB first paint; the parts of `schedule` and `arrangement` in it are 6 KB (`sounds`), 6 KB (`arrange`)
and 5 KB (the chord sheets' store), each pulled in by a constant or a helper an eager store uses (`TEMPO_RANGE`,
`HANDS`, `bassLine`, `textToSheet`). Splitting the songs means every synchronous lookup of a piece by id learns to wait;
each is about 5% of the first paint, beside Base UI's and React DOM's 60%.

## Next, in order of the win

1. The built-in songs as data loaded at idle (Linear's lazy hydration): the Songs list draws from them on its first
   screen, so their titles, composers and keys split from the music first (a data refactor across `selectors.ts`).
2. `music`, `arrangement` and `schedule` out of the entry: imported by the screens that play or print.
3. ~~A persisted outbox of field-level changes for the cloud~~: the sync runner already keeps one, per document
   (`pt-sync`, `runner.ts`): each synced store's change is journalled with its time and the last agreed copy, kept
   across reloads and offline, and pushed at the next sync with a three-way merge against the cloud's copy and a
   compare-and-set on that base (three tries), so a replay is idempotent. Field-level entries would add nothing the
   merge does not already give.
