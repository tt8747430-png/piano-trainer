import { freshNumber } from '@/shared/lib'
import { defaultPattern } from '@/entities/pattern'
import {
  defaultBand,
  IN_HAND,
  MOST_CHORD_TRACKS,
  MOST_RECENT_TRACKS,
  newTrackInHand,
  personalSongId,
  sameTrack,
  selectChordTrackSongs,
  trackName,
  type ChordTrack,
  type PersonalSong,
  type PiecesState,
  type PiecesStore,
  type SongBand,
  type TrackInHand,
} from '@/entities/piece'

type Tracks = PiecesState['chordTracks']

const withTracks = (store: PiecesStore, change: (tracks: Tracks) => Partial<Tracks>) =>
  store.setState((state) => ({
    chordTracks: { ...state.chordTracks, ...change(state.chordTracks) },
  }))

const withSong = (store: PiecesStore, id: string, change: (song: PersonalSong) => PersonalSong) =>
  store.setState((state) => ({
    songs: state.songs.map((song) => (song.id === id ? change(song) : song)),
  }))

const without = <T>(record: Readonly<Record<string, T>>, id: string): Record<string, T> =>
  Object.fromEntries(Object.entries(record).filter(([each]) => each !== id))

export function editTrack(store: PiecesStore, id: string | undefined, track: ChordTrack): void {
  if (id === undefined) {
    withTracks(store, ({ inHand }) => ({ inHand: { ...inHand, ...track } }))
    return
  }
  const song = store.getState().songs.find((each) => each.id === id)
  withTracks(store, ({ drafts }) => ({
    drafts: song && sameTrack(track, song) ? without(drafts, id) : { ...drafts, [id]: track },
  }))
}

export function setTrackBand(
  store: PiecesStore,
  id: string | undefined,
  change: Partial<SongBand>,
): void {
  if (id === undefined) {
    withTracks(store, ({ inHand }) => ({
      inHand: { ...inHand, band: { ...inHand.band, ...change } },
    }))
    return
  }
  withSong(store, id, (song) => ({ ...song, band: { ...(song.band ?? defaultBand()), ...change } }))
}

export function setTrackTempo(store: PiecesStore, id: string | undefined, tempo: number): void {
  if (id === undefined) {
    withTracks(store, ({ inHand }) => ({ inHand: { ...inHand, tempo } }))
    return
  }
  withSong(store, id, (song) => ({ ...song, tempo }))
}

export function saveDraft(store: PiecesStore, id: string): void {
  const draft = store.getState().chordTracks.drafts[id]
  if (!draft) return
  withSong(store, id, (song) => ({ ...song, ...draft }))
  withTracks(store, ({ drafts }) => ({ drafts: without(drafts, id) }))
}

export function discardDraft(store: PiecesStore, id: string): ChordTrack | null {
  const kept = store.getState().chordTracks.drafts[id] ?? null
  withTracks(store, ({ drafts }) => ({ drafts: without(drafts, id) }))
  return kept
}

export function restoreDraft(store: PiecesStore, id: string, draft: ChordTrack): void {
  withTracks(store, ({ drafts }) => ({ drafts: { ...drafts, [id]: draft } }))
}

export function holdTrack(store: PiecesStore, held: TrackInHand): TrackInHand {
  const { inHand } = store.getState().chordTracks
  withTracks(store, () => ({ inHand: held }))
  return inHand
}

export function watchInHand(store: PiecesStore): (changed: () => void) => () => void {
  const { inHand } = store.getState().chordTracks
  return (changed) =>
    store.subscribe((state) => {
      if (state.chordTracks.inHand !== inHand) changed()
    })
}

export function saveInHandAs(store: PiecesStore, name: string, held: TrackInHand): string | null {
  const kept = trackName(name)
  const state = store.getState()
  if (!kept || selectChordTrackSongs(state).length >= MOST_CHORD_TRACKS) return null
  const id = personalSongId(freshNumber())
  const { key, meter, lines, tempo, band } = held
  const song: PersonalSong = {
    id,
    title: kept,
    key,
    meter,
    tempo,
    pattern: defaultPattern('song'),
    lines,
    band,
    added: new Date().toISOString(),
  }
  store.setState({ songs: [song, ...state.songs] })
  return id
}

export function renameTrack(store: PiecesStore, id: string, name: string): boolean {
  const kept = trackName(name)
  if (!kept || !store.getState().songs.some((song) => song.id === id)) return false
  withSong(store, id, (song) => ({ ...song, title: kept }))
  return true
}

export function duplicateTrack(store: PiecesStore, id: string, name: string): string | null {
  const state = store.getState()
  const at = state.songs.findIndex((song) => song.id === id)
  const original = state.songs[at]
  const kept = trackName(name)
  if (!original || !kept || selectChordTrackSongs(state).length >= MOST_CHORD_TRACKS) return null
  const { publicId: _shared, ...copied } = original
  const copy: PersonalSong = {
    ...copied,
    id: personalSongId(freshNumber()),
    title: kept,
    added: new Date().toISOString(),
  }
  const draft = state.chordTracks.drafts[id]
  store.setState({
    songs: state.songs.toSpliced(at + 1, 0, copy),
    chordTracks: {
      ...state.chordTracks,
      drafts: draft ? { ...state.chordTracks.drafts, [copy.id]: draft } : state.chordTracks.drafts,
    },
  })
  return copy.id
}

export function deleteTrack(store: PiecesStore, id: string): (() => void) | null {
  const state = store.getState()
  const at = state.songs.findIndex((song) => song.id === id)
  const gone = state.songs[at]
  if (!gone) return null
  const tracks = state.chordTracks
  const opened = tracks.recent.indexOf(id)
  store.setState({
    songs: state.songs.filter((song) => song.id !== id),
    chordTracks: {
      ...tracks,
      drafts: without(tracks.drafts, id),
      links: without(tracks.links, id),
      recent: tracks.recent.filter((each) => each !== id),
    },
  })
  return () => {
    const now = store.getState()
    if (now.songs.some((song) => song.id === id)) return
    store.setState({
      songs: now.songs.toSpliced(Math.min(at, now.songs.length), 0, gone),
      chordTracks: {
        ...now.chordTracks,
        drafts: tracks.drafts[id]
          ? { ...now.chordTracks.drafts, [id]: tracks.drafts[id] }
          : now.chordTracks.drafts,
        links: tracks.links[id]
          ? { ...now.chordTracks.links, [id]: tracks.links[id] }
          : now.chordTracks.links,
        recent:
          opened < 0
            ? now.chordTracks.recent
            : now.chordTracks.recent.toSpliced(opened, 0, id).slice(0, MOST_RECENT_TRACKS),
      },
    })
  }
}

export function markOpened(store: PiecesStore, id: string | undefined): void {
  const opened = id ?? IN_HAND
  const { recent } = store.getState().chordTracks
  if (recent[0] === opened) return
  withTracks(store, () => ({
    recent: [opened, ...recent.filter((each) => each !== opened)].slice(0, MOST_RECENT_TRACKS),
  }))
}

export function startNew(store: PiecesStore): void {
  withTracks(store, () => ({ inHand: newTrackInHand() }))
}
