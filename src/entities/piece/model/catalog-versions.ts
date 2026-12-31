import type { PieceMusic } from './music'
import { changesRenumbered, samePrints } from './music-changes'
import { isPersonalSongId } from './personal/song'
import { selectVersionSource, versionableEntry } from './selectors'
import { baseOfVersion, type SongVersions } from './song-versions'
import type { PiecesState, PiecesStore } from './store'
import type { MusicChanges, MusicPrints } from './types'
import { musicPrints } from './version-changes'

interface Move {
  readonly before: MusicPrints
  readonly after: MusicPrints
}

const sameBasePrints = (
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
  const was = versions.basePrints ?? {}
  const basePrints: Record<string, MusicPrints> = {}
  const moves = new Map<string, Move>()
  for (const base of bases) {
    const before = Object.hasOwn(was, base) ? was[base] : undefined
    const music = sourceOf(base)
    const after = music && musicPrints(music)
    if (after) basePrints[base] = after
    else if (before) basePrints[base] = before
    if (before && after && !samePrints(before, after)) moves.set(base, { before, after })
  }
  if (moves.size === 0 && sameBasePrints(was, basePrints)) return versions
  const list =
    moves.size === 0
      ? versions.list
      : versions.list.map((version) => {
          const move = moves.get(baseOfVersion(version.id))
          return move && version.changes
            ? { ...version, changes: changesRenumbered(version.changes, move.before, move.after) }
            : version
        })
  const { basePrints: _basePrints, ...rest } = versions
  return { ...rest, list, ...(Object.keys(basePrints).length > 0 ? { basePrints } : {}) }
}

export interface PieceEdit {
  readonly changes: MusicChanges
  readonly basePrints?: MusicPrints
}

export function editsOnMusic(edit: PieceEdit, music: PieceMusic | undefined): PieceEdit {
  if (!music) return edit
  const now = musicPrints(music)
  if (!edit.basePrints) return { changes: edit.changes, basePrints: now }
  if (samePrints(edit.basePrints, now)) return edit
  return { changes: changesRenumbered(edit.changes, edit.basePrints, now), basePrints: now }
}

type CatalogEdits = Pick<PiecesState, 'versions' | 'versionBasePrints'>

function catalogEditsOnMusic(state: CatalogEdits & Pick<PiecesState, 'songs'>): CatalogEdits {
  const was = state.versionBasePrints ?? {}
  const versions: Record<string, MusicChanges> = {}
  const versionBasePrints: Record<string, MusicPrints> = {}
  let moved = Object.keys(was).some((id) => !Object.hasOwn(state.versions, id))
  for (const [id, changes] of Object.entries(state.versions)) {
    const basePrints = Object.hasOwn(was, id) ? was[id] : undefined
    const edit = { changes, ...(basePrints ? { basePrints } : {}) }
    const now = editsOnMusic(edit, selectVersionSource(state, id, 'original'))
    if (now !== edit) moved = true
    versions[id] = now.changes
    if (now.basePrints) versionBasePrints[id] = now.basePrints
  }
  return moved ? { versions, versionBasePrints } : state
}

function catalogVersionsOnMusic(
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
  let checkedEdits: PiecesState['versions'] | undefined
  const check = (): void => {
    const state = store.getState()
    if (state.songVersions === checked && state.versions === checkedEdits) return
    const songVersions = catalogVersionsOnMusic(state)
    const edits = catalogEditsOnMusic(state)
    checked = songVersions
    checkedEdits = edits.versions
    if (songVersions !== state.songVersions) store.setState({ songVersions })
    if (edits !== state) store.setState(edits)
  }
  check()
  return store.subscribe(check)
}
