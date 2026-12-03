import {
  isBuiltInVersion,
  selectSongVersions,
  VERSION_NAME_MAX,
  type PiecesStore,
  type SongVersions,
  type VersionParams,
} from '@/entities/piece'

const write = (store: PiecesStore, song: string, versions: SongVersions): void =>
  store.setState({ songVersions: { ...store.getState().songVersions, [song]: versions } })

const named = (name: string): string => name.trim().slice(0, VERSION_NAME_MAX)

/**
 * A new version of a song (R74, VERPANEL's New version): the choices it plays, named, last in the
 * list; its id, or null for a name of nothing.
 */
export function addSongVersion(
  store: PiecesStore,
  song: string,
  name: string,
  params: VersionParams,
): string | null {
  const kept = named(name)
  if (!kept) return null
  const versions = selectSongVersions(store.getState(), song)
  const id = `v${versions.next}`
  write(store, song, {
    ...versions,
    list: [...versions.list, { id, name: kept, params }],
    next: versions.next + 1,
  })
  return id
}

/** A version's new name (Rename…), a built-in one's too; false where the name is nothing or the version is gone. */
export function renameSongVersion(
  store: PiecesStore,
  song: string,
  id: string,
  name: string,
): boolean {
  const kept = named(name)
  const versions = selectSongVersions(store.getState(), song)
  if (!kept) return false
  if (isBuiltInVersion(id)) {
    write(store, song, { ...versions, names: { ...versions.names, [id]: kept } })
    return true
  }
  if (!versions.list.some((each) => each.id === id)) return false
  write(store, song, {
    ...versions,
    list: versions.list.map((each) => (each.id === id ? { ...each, name: kept } : each)),
  })
  return true
}

/** The version the song opens on (Set as default): a built-in one's name or a saved one's id. */
export function setDefaultSongVersion(store: PiecesStore, song: string, id: string): void {
  write(store, song, { ...selectSongVersions(store.getState(), song), opens: id })
}

/**
 * A version the learner made, gone at once (R38): the song opens as written if it opened on it; the
 * returned undo puts it back in its place and as the default it was, or null where it is not there.
 */
export function deleteSongVersion(
  store: PiecesStore,
  song: string,
  id: string,
): (() => void) | null {
  const versions = selectSongVersions(store.getState(), song)
  const at = versions.list.findIndex((each) => each.id === id)
  const gone = versions.list[at]
  if (!gone) return null
  write(store, song, {
    ...versions,
    list: versions.list.filter((each) => each.id !== id),
    opens: versions.opens === id ? 'original' : versions.opens,
  })
  return () => {
    const now = selectSongVersions(store.getState(), song)
    if (now.list.some((each) => each.id === id)) return
    write(store, song, {
      ...now,
      list: [...now.list.slice(0, at), gone, ...now.list.slice(at)],
      opens: versions.opens === id ? id : now.opens,
    })
  }
}
