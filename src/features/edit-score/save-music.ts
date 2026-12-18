import {
  sameMusic,
  type PersonalSong,
  type PersonalSongId,
  type PieceId,
  type PieceMusic,
  type PiecesStore,
} from '@/entities/piece'
import { resetVersion } from './reset-version'
import { saveVersionMusic } from './song-versions'

export type MusicTarget =
  | { readonly kind: 'version'; readonly id: PieceId; readonly original: PieceMusic }
  | { readonly kind: 'song'; readonly id: PersonalSongId }
  | { readonly kind: 'own'; readonly id: string; readonly version: string }

const songFactsOf = ({ id, title, author, publicId, note, added }: PersonalSong) => ({
  id,
  title,
  added,
  ...(author ? { author } : {}),
  ...(publicId ? { publicId } : {}),
  ...(note ? { note } : {}),
})

export function saveMusic(store: PiecesStore, target: MusicTarget, music: PieceMusic): void {
  if (target.kind === 'own') {
    saveVersionMusic(store, target.id, target.version, music)
  } else if (target.kind === 'song') {
    store.setState((state) => ({
      songs: state.songs.map((song) =>
        song.id === target.id ? { ...songFactsOf(song), ...music } : song,
      ),
    }))
  } else if (sameMusic(target.original, music)) {
    resetVersion(store, target.id)
  } else {
    store.setState((state) => ({ versions: { ...state.versions, [target.id]: music } }))
  }
}
