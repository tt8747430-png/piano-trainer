import {
  catalogChanges,
  sameMusic,
  type PieceId,
  type PieceMusic,
  type PiecesStore,
  type SongEditing,
} from '@/entities/piece'
import { resetVersion } from './reset-version'
import { saveVersionMusic } from './song-versions'

export type MusicTarget =
  | { readonly kind: 'version'; readonly id: PieceId; readonly original: PieceMusic }
  | { readonly kind: 'song'; readonly id: PieceId; readonly editing: SongEditing }
  | { readonly kind: 'saved-version'; readonly id: PieceId; readonly version: string }

export function saveMusic(store: PiecesStore, target: MusicTarget, music: PieceMusic): void {
  if (target.kind === 'saved-version') saveVersionMusic(store, target.id, target.version, music)
  else if (target.kind === 'song') target.editing.saveMusic(target.id, music)
  else if (sameMusic(target.original, music)) resetVersion(store, target.id)
  else {
    const changes = catalogChanges(target.id, music)
    if (changes)
      store.setState((state) => ({ versions: { ...state.versions, [target.id]: changes } }))
  }
}
