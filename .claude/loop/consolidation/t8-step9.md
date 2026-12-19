# T8 step 9: versions that share their music, saved shape (written 2026-12-19, before code)

Merge into `t8-plan.md` after step 7 lands.

## The reference apps

- **Sibelius** has File › Versions, which keeps whole snapshots and a Compare command that lists the differences.
- **Dorico** keeps no versions inside a project. Its nearest idea is flows and layouts sharing one set of music.
- **MuseScore** keeps none either.

Our versions are a teaching feature: a simpler arrangement, a choir's edition, a learner's own changes. So the model
follows Dorico's principle that music is written once and shared, and keeps Sibelius's Compare as the way to show the
difference.

The app already stores harmonies this way: `Harmony.lines` replaces bar lines by index over the original.

## Today

- A song's `versions?: PublishedVersion[]` hold `{ id, name, music: PieceMusic }`, each a whole copy.
- The learner's saved versions sit in the store's `versions: Record<PieceId, PieceMusic>` and `SongVersions.list`
  (`SavedVersion.music?`), also whole copies.

## End shape

```ts
interface MusicChanges {
  readonly fields?: Partial<Pick<FlowMusic, 'key' | 'meter' | 'tempo' | 'pattern' | 'leadSheet' | …>>
  readonly lines?: Readonly<Record<number, string>>                      // replaced bar lines, as harmonies
  readonly staves?: Readonly<Record<number, Readonly<Record<number, string>>>> // staff → bar → that bar's notes text
  readonly hands?: Readonly<Partial<Record<'rh' | 'lh', Readonly<Record<number, string>>>>>
  readonly spans?: …                                                     // spans wholly inside a changed bar go with it
  readonly added?: …                                                     // staves or players the version adds
}
interface PublishedVersion { readonly id: string; readonly name: LocalText; readonly from?: string; readonly changes: MusicChanges }
// SavedVersion.music → SavedVersion.changes; store.versions: Record<PieceId, MusicChanges>
```

`from` is either the original (the default) or another version's id, with no cycles.

## Behaviour

- **Reading:** a version is its source with its changes applied, bar by bar. A change to the original shows in every
  version that left that bar alone.
- **Saving:** saving a version stores the bars that differ from its source; a bar back to the source is dropped.
- **Compare** (Sibelius): the version list shows how many bars differ, and the score can mark changed bars.
- **The original moves:** bars inserted or deleted in the original renumber the versions' bar keys. Inserting and
  deleting bars therefore renumber every version, and the bar-structure edits apply that to versions too.

## Step

- Each whole-copy version becomes its difference from its source, checked to read back to the same music. A version
  that fails the check keeps its whole music as `changes` covering every bar, so nothing is lost.
- pt-pieces +1, pt-history +1, and the learner store's steps.
- A content migration for the catalog's published versions (backup first). The schemas migration comes before it.
