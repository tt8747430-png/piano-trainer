import { chordTrackOfSong, type ChordTrack } from './chord-track'
import type { ChordTracks } from './chord-tracks'
import type { PersonalSong } from './personal/song'
import { defaultBand, type SongBand } from './song-band'
import type { PiecesState } from './store'

export interface ChordTrackSong {
  readonly id: string
  readonly name: string
  readonly track: ChordTrack
  readonly draft: ChordTrack | null
  readonly tempo: number
  readonly band: SongBand
}

export const selectChordTracks = (state: PiecesState): ChordTracks => state.chordTracks

const songsSeen = new WeakMap<readonly PersonalSong[], readonly PersonalSong[]>()

export function selectChordTrackSongs(state: PiecesState): readonly PersonalSong[] {
  const seen = songsSeen.get(state.songs)
  if (seen) return seen
  const tracks = state.songs.filter((song) => chordTrackOfSong(song) !== null)
  songsSeen.set(state.songs, tracks)
  return tracks
}

export function chordTrackSong(state: PiecesState, id: string): ChordTrackSong | undefined {
  const song = state.songs.find((each) => each.id === id)
  const track = song ? chordTrackOfSong(song) : null
  if (!song || !track) return undefined
  return {
    id: song.id,
    name: song.title,
    track,
    draft: state.chordTracks.drafts[id] ?? null,
    tempo: song.tempo,
    band: song.band ?? defaultBand(),
  }
}
