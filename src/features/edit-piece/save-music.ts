import {
  sameMusic,
  type OwnSong,
  type OwnSongId,
  type PieceId,
  type PieceMusic,
  type PiecesStore,
} from '@/entities/piece'
import { resetVersion } from './reset-version'

export type MusicTarget =
  | { readonly kind: 'version'; readonly id: PieceId; readonly original: PieceMusic }
  | { readonly kind: 'song'; readonly id: OwnSongId }

const songFactsOf = ({ id, title, author, publicId, note, added }: OwnSong) => ({
  id,
  title,
  added,
  ...(author ? { author } : {}),
  ...(publicId ? { publicId } : {}),
  ...(note ? { note } : {}),
})

export function saveMusic(store: PiecesStore, target: MusicTarget, music: PieceMusic): void {
  if (target.kind === 'song') {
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
