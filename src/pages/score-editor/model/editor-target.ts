import {
  isPersonalSongId,
  musicOf,
  pieceKey,
  selectPersonalSong,
  selectVersion,
  selectVersionMusic,
  versionableEntry,
  type ChartPiece,
  type Listing,
  type PersonalSongId,
  type PieceId,
  type PieceMusic,
  type PiecesState,
  readDraft,
  writeDraft,
} from '@/entities/piece'
import { chartStart, type MusicTarget } from '@/features/edit-score'

const asWritten = (music: PieceMusic): PieceMusic => writeDraft(readDraft(music))

export type EditorTarget =
  | {
      readonly kind: 'version'
      readonly id: PieceId
      readonly entry: ChartPiece | Listing
      readonly music: PieceMusic
      readonly original: PieceMusic
      readonly ver?: string
    }
  | {
      readonly kind: 'song'
      readonly id: PersonalSongId
      readonly music: PieceMusic & { readonly title: string }
      readonly ver?: string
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

function mainTarget(state: PiecesState, id: string): EditorTarget | undefined {
  if (isPersonalSongId(id)) {
    const song = selectPersonalSong(state, id)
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

export function editorTarget(
  state: PiecesState,
  id: string,
  ver?: string,
): EditorTarget | undefined {
  const main = mainTarget(state, id)
  const own = selectVersionMusic(state, id, ver)
  if (!main || !own || !ver) return main
  if (main.kind === 'song') return { ...main, music: { ...own, title: main.music.title }, ver }
  if (main.kind === 'version') return { ...main, music: own, ver }
  return main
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
  if (target.ver) return selectVersionMusic(state, target.id, target.ver)
  if (target.kind === 'version') return selectVersion(state, target.id) ?? target.original
  const song = selectPersonalSong(state, target.id)
  if (!song) return undefined
  const { id: _id, ...music } = song
  return music
}

export const savingTo = (
  target: Exclude<EditorTarget, { kind: 'original' | 'example' }>,
): MusicTarget =>
  target.ver
    ? { kind: 'own', id: target.id, version: target.ver }
    : target.kind === 'song'
      ? { kind: 'song', id: target.id }
      : { kind: 'version', id: target.id, original: target.original }
