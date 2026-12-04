import {
  isOwnSongId,
  musicOf,
  pieceKey,
  selectOwnSong,
  selectVersion,
  versionableEntry,
  type ChartPiece,
  type Listing,
  type OwnSongId,
  type PieceId,
  type PieceMusic,
  type PiecesState,
} from '@/entities/piece'
import { chartStart, type MusicTarget } from '@/features/edit-piece'
import { readDraft, writeDraft } from '@/features/score-editor'

const asWritten = (music: PieceMusic): PieceMusic => writeDraft(readDraft(music))

export type EditorTarget =
  | {
      readonly kind: 'version'
      readonly id: PieceId
      readonly entry: ChartPiece | Listing
      readonly music: PieceMusic
      readonly original: PieceMusic
    }
  | {
      readonly kind: 'song'
      readonly id: OwnSongId
      readonly music: PieceMusic & { readonly title: string }
    }
  | {
      readonly kind: 'original'
      readonly id: PieceId
      readonly entry: ChartPiece
      readonly music: PieceMusic
      readonly save: (music: PieceMusic) => void
    }
  | {
      readonly kind: 'example'
      readonly id: string
      readonly entry: ChartPiece
      readonly music: PieceMusic
      readonly save: (music: PieceMusic) => void
      readonly close: () => void
    }

export function editorTarget(state: PiecesState, id: string): EditorTarget | undefined {
  if (isOwnSongId(id)) {
    const song = selectOwnSong(state, id)
    if (!song) return undefined
    const { id: _id, ...music } = song
    return { kind: 'song', id, music }
  }
  const entry = versionableEntry(id)
  if (!entry) return undefined
  const original = asWritten(
    entry.kind === 'listing' ? chartStart(pieceKey(entry), entry.meter) : musicOf(entry),
  )
  return { kind: 'version', id, entry, music: selectVersion(state, id) ?? original, original }
}

export const originalTarget = (
  entry: ChartPiece,
  music: PieceMusic,
  save: (music: PieceMusic) => void,
): EditorTarget => ({ kind: 'original', id: entry.id, entry, music: asWritten(music), save })

export const exampleTarget = (
  title: string,
  music: PieceMusic,
  save: (music: PieceMusic) => void,
  close: () => void,
): EditorTarget => ({
  kind: 'example',
  id: 'example',
  entry: { id: 'example', kind: 'song', title, ...music },
  music: asWritten(music),
  save,
  close,
})

export function savedMusic(state: PiecesState, target: EditorTarget): PieceMusic | undefined {
  if (target.kind === 'original' || target.kind === 'example') return undefined
  if (target.kind === 'version') return selectVersion(state, target.id) ?? target.original
  const song = selectOwnSong(state, target.id)
  if (!song) return undefined
  const { id: _id, ...music } = song
  return music
}

export const savingTo = (
  target: Exclude<EditorTarget, { kind: 'original' | 'example' }>,
): MusicTarget =>
  target.kind === 'song'
    ? { kind: 'song', id: target.id }
    : { kind: 'version', id: target.id, original: target.original }
