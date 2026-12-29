import { freshNumber } from '@/shared/lib'
import { withSongCredit, withSongFacts } from '../song-facts'
import { songTitle } from '../song-limits'
import type { SongEditing, SongMaking, SongSource } from '../songs'
import type { PiecesStore } from '../store'
import type { ChartPiece } from '../types'
import type { PieceMusic } from '../music'
import { versionRenumbered } from '../version-changes'
import { personalSongId, type PersonalSong } from './song'

const pieces = new WeakMap<PersonalSong, ChartPiece>()

function pieceOf(song: PersonalSong): ChartPiece {
  const known = pieces.get(song)
  if (known) return known
  const { author, ...rest } = song
  const piece: ChartPiece = {
    ...rest,
    kind: 'song',
    ...(author ? { credits: [{ role: 'published-by', names: author }] } : {}),
  }
  pieces.set(song, piece)
  return piece
}

function renumberVersions(
  store: PiecesStore,
  id: string,
  before: PieceMusic,
  after: PieceMusic,
): void {
  const versions = store.getState().songVersions[id]
  if (!versions?.list.some((version) => version.changes)) return
  const list = versions.list.map((version) =>
    version.changes
      ? { ...version, changes: versionRenumbered(version.changes, before, after) }
      : version,
  )
  store.setState((state) => ({
    songVersions: { ...state.songVersions, [id]: { ...versions, list } },
  }))
}

const factsOf = ({ id, title, author, publicId, note, band, added }: PersonalSong) => ({
  id,
  title,
  added,
  ...(author ? { author } : {}),
  ...(publicId ? { publicId } : {}),
  ...(note ? { note } : {}),
  ...(band ? { band } : {}),
})

export function personalSongSource(store: PiecesStore): SongSource {
  let held: { songs: readonly PersonalSong[]; items: readonly ChartPiece[] } | undefined
  const items = (): readonly ChartPiece[] => {
    const { songs } = store.getState()
    if (held?.songs === songs) return held.items
    held = { songs, items: songs.map(pieceOf) }
    return held.items
  }
  const change = (id: string, next: (song: PersonalSong) => PersonalSong): boolean => {
    const { songs } = store.getState()
    if (!songs.some((song) => song.id === id)) return false
    store.setState({ songs: songs.map((song) => (song.id === id ? next(song) : song)) })
    return true
  }
  const added = (song: Omit<PersonalSong, 'id' | 'added'>): string => {
    const { songs } = store.getState()
    const id = personalSongId(freshNumber())
    store.setState({
      songs: [...songs, { ...song, id, added: new Date().toISOString() }],
    })
    return id
  }
  const editing: SongEditing = {
    saveMusic: (id, music) => {
      const before = store.getState().songs.find((song) => song.id === id)
      const saved = change(id, (song) => ({ ...factsOf(song), ...music }))
      if (saved && before) renumberVersions(store, id, before, music)
      return saved
    },
    setFacts: (id, facts, locale) => change(id, (song) => withSongFacts(song, facts, locale, true)),
    setCredit: (id, field, text) => change(id, (song) => withSongCredit(song, field, text)),
    remove: (id) => {
      const { songs } = store.getState()
      const at = songs.findIndex((song) => song.id === id)
      const song = songs[at]
      if (!song) return null
      store.setState((state) => ({ songs: state.songs.filter((each) => each.id !== id) }))
      return () =>
        store.setState((state) =>
          state.songs.some((each) => each.id === id)
            ? state
            : { songs: state.songs.toSpliced(Math.min(at, state.songs.length), 0, song) },
        )
    },
  }
  const making: SongMaking = {
    create: (title, music) => {
      const kept = songTitle(title)
      if (!kept) return null
      const { newLayout } = store.getState()
      return added({
        ...music,
        title: kept,
        ...(newLayout?.notation ? { notation: newLayout.notation } : {}),
        ...(newLayout?.format ? { layouts: { score: newLayout.format } } : {}),
      })
    },
    add: (song, from = {}) =>
      added({
        ...song.music,
        title: song.title,
        ...(from.author ? { author: from.author } : {}),
        ...(from.publicId ? { publicId: from.publicId } : {}),
      }),
    copiedFrom: (publicId) => store.getState().songs.find((song) => song.publicId === publicId)?.id,
  }
  return { items, subscribe: (listener) => store.subscribe(listener), editing, making }
}
