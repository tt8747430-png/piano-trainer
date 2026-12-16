import { isRecord, unchangedSave } from '@/shared/lib'

const SETLIST_ID = /^set-([1-9]\d*)$/

function folderOfSetlist(setlist: unknown): unknown {
  if (!isRecord(setlist) || typeof setlist.id !== 'string') return setlist
  const number = SETLIST_ID.exec(setlist.id)?.[1]
  if (number === undefined) return setlist
  return {
    id: `folder-${number}`,
    name: setlist.name,
    picture: 'music',
    paint: 'sand',
    songs: setlist.pieces,
  }
}

export function setlistsBecomeFolders(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { setlists, nextSetlist, ...rest } = saved
  return {
    ...rest,
    folders: Array.isArray(setlists) ? setlists.map(folderOfSetlist) : [],
    home: [],
    archive: [],
    nextFolder: nextSetlist,
  }
}

const SORTS_RENAMED: Readonly<Record<string, readonly [string, string]>> = {
  name: ['title', 'ascending'],
  recent: ['played', 'descending'],
}

export function sortsRenamed(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { sort, ...rest } = saved
  const renamed = typeof sort === 'string' ? SORTS_RENAMED[sort] : undefined
  return renamed ? { ...rest, sort: renamed[0], direction: renamed[1] } : rest
}

export function cardLooksGone(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { cardLooks: _cardLooks, ...rest } = saved
  return rest
}

export const LIBRARY_STEPS = {
  1: setlistsBecomeFolders,
  2: unchangedSave,
  3: unchangedSave,
  4: unchangedSave,
  5: unchangedSave,
  6: sortsRenamed,
  7: unchangedSave,
  8: cardLooksGone,
} as const
