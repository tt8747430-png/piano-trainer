import type { PieceMusic } from './music'
import { changesRenumbered, samePrints } from './music-changes'
import { isPersonalSongId } from './personal/song'
import { selectVersionSource, versionableEntry } from './selectors'
import { baseOfVersion, type SongVersions } from './song-versions'
import type { PiecesState, PiecesStore } from './store'
import type { MusicPrints } from './types'
import { musicPrints } from './version-changes'

interface Move {
  readonly before: MusicPrints
  readonly after: MusicPrints
}

const sameMadeOn = (
  was: Readonly<Record<string, MusicPrints>>,
  now: Readonly<Record<string, MusicPrints>>,
): boolean =>
  Object.keys(was).length === Object.keys(now).length &&
  Object.entries(now).every(
    ([base, prints]) => Object.hasOwn(was, base) && samePrints(was[base] ?? {}, prints),
  )

export function versionsOnMusic(
  versions: SongVersions,
  sourceOf: (base: string) => PieceMusic | undefined,
): SongVersions {
  const bases = new Set(
    versions.list.flatMap((version) => (version.changes ? [baseOfVersion(version.id)] : [])),
  )
  const was = versions.madeOn ?? {}
  const madeOn: Record<string, MusicPrints> = {}
  const moves = new Map<string, Move>()
  for (const base of bases) {
    const before = Object.hasOwn(was, base) ? was[base] : undefined
    const music = sourceOf(base)
    const after = music && musicPrints(music)
    if (after) madeOn[base] = after
    else if (before) madeOn[base] = before
    if (before && after && !samePrints(before, after)) moves.set(base, { before, after })
  }
  if (moves.size === 0 && sameMadeOn(was, madeOn)) return versions
  const list =
    moves.size === 0
      ? versions.list
      : versions.list.map((version) => {
          const move = moves.get(baseOfVersion(version.id))
          return move && version.changes
            ? { ...version, changes: changesRenumbered(version.changes, move.before, move.after) }
            : version
        })
  const { madeOn: _madeOn, ...rest } = versions
  return { ...rest, list, ...(Object.keys(madeOn).length > 0 ? { madeOn } : {}) }
}

export function catalogVersionsOnMusic(
  state: Pick<PiecesState, 'songVersions' | 'songs'>,
): PiecesState['songVersions'] {
  let moved = false
  const songVersions = Object.fromEntries(
    Object.entries(state.songVersions).map(([id, versions]) => {
      if (isPersonalSongId(id) || !versionableEntry(id)) return [id, versions]
      const now = versionsOnMusic(versions, (base) => selectVersionSource(state, id, base))
      if (now !== versions) moved = true
      return [id, now]
    }),
  )
  return moved ? songVersions : state.songVersions
}

export function keepCatalogVersionsOnMusic(store: PiecesStore): () => void {
  let checked: PiecesState['songVersions'] | undefined
  const check = (): void => {
    const state = store.getState()
    if (state.songVersions === checked) return
    const songVersions = catalogVersionsOnMusic(state)
    checked = songVersions
    if (songVersions !== state.songVersions) store.setState({ songVersions })
  }
  check()
  return store.subscribe(check)
}
