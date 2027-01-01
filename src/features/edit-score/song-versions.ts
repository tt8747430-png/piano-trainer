import {
  isFixedVersion,
  publishedOfVersion,
  selectSongVersions,
  selectVersionMusic,
  selectVersionSource,
  versionChanges,
  VERSION_NAME_MAX,
  type PieceMusic,
  type PiecesStore,
  type SongVersions,
  type VersionParams,
} from '@/entities/piece'

const write = (store: PiecesStore, song: string, versions: SongVersions): void =>
  store.setState({ songVersions: { ...store.getState().songVersions, [song]: versions } })

const named = (name: string): string => name.trim().slice(0, VERSION_NAME_MAX)

const changesFor = (store: PiecesStore, song: string, id: string, music: PieceMusic) =>
  versionChanges(selectVersionSource(store.getState(), song, id), music)

export function addSongVersion(
  store: PiecesStore,
  song: string,
  name: string,
  params: VersionParams,
  from: string,
): string | null {
  const kept = named(name)
  if (!kept) return null
  const versions = selectSongVersions(store.getState(), song)
  const id = `v${versions.next}`
  const music = selectVersionMusic(store.getState(), song, from)
  const changes = music && changesFor(store, song, id, music)
  write(store, song, {
    ...versions,
    list: [...versions.list, { id, name: kept, params, ...(changes ? { changes } : {}) }],
    next: versions.next + 1,
  })
  return id
}

export function addMusicVersion(
  store: PiecesStore,
  song: string,
  name: string,
  { title: _title, ...music }: PieceMusic,
): string | null {
  const kept = named(name)
  if (!kept) return null
  const versions = selectSongVersions(store.getState(), song)
  const id = `v${versions.next}`
  write(store, song, {
    ...versions,
    list: [
      ...versions.list,
      { id, name: kept, params: {}, changes: changesFor(store, song, id, music) },
    ],
    next: versions.next + 1,
  })
  return id
}

export function saveVersionMusic(
  store: PiecesStore,
  song: string,
  id: string,
  { title: _title, ...music }: PieceMusic,
): void {
  const versions = selectSongVersions(store.getState(), song)
  const published = publishedOfVersion(id)
  const changes = changesFor(store, song, id, music)
  if (published !== null && !versions.list.some((each) => each.id === id)) {
    write(store, song, {
      ...versions,
      list: [...versions.list, { id, name: published, params: {}, changes }],
    })
    return
  }
  if (!versions.list.some((each) => each.id === id)) return
  write(store, song, {
    ...versions,
    list: versions.list.map((each) => (each.id === id ? { ...each, changes } : each)),
  })
}

export function renameSongVersion(
  store: PiecesStore,
  song: string,
  id: string,
  name: string,
): boolean {
  const kept = named(name)
  const versions = selectSongVersions(store.getState(), song)
  if (!kept) return false
  if (isFixedVersion(id)) {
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

export function setDefaultSongVersion(store: PiecesStore, song: string, id: string): void {
  write(store, song, { ...selectSongVersions(store.getState(), song), opens: id })
}

export function deleteSongVersion(
  store: PiecesStore,
  song: string,
  id: string,
): (() => void) | null {
  const versions = selectSongVersions(store.getState(), song)
  const at = versions.list.findIndex((each) => each.id === id)
  const gone = versions.list[at]
  if (!gone) return null
  const openedFirst = versions.opens === id && publishedOfVersion(id) === null
  write(store, song, {
    ...versions,
    list: versions.list.filter((each) => each.id !== id),
    opens: openedFirst ? 'original' : versions.opens,
  })
  return () => {
    const now = selectSongVersions(store.getState(), song)
    if (now.list.some((each) => each.id === id)) return
    write(store, song, {
      ...now,
      list: [...now.list.slice(0, at), gone, ...now.list.slice(at)],
      opens: openedFirst ? id : now.opens,
    })
  }
}
