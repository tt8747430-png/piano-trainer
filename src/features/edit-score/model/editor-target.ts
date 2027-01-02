import {
  musicOf,
  pieceKey,
  selectSongVersions,
  selectVersion,
  selectVersionMusic,
  songMusic,
  versionableEntry,
  withOwnAccompaniment,
  writtenOriginal,
  type ChartPiece,
  type Listing,
  type PieceId,
  type PieceMusic,
  type PiecesState,
  type SongEditing,
  type Songs,
  readDraft,
  writeDraft,
} from '@/entities/piece'
import { chartStart } from '../make-song'
import { type MusicTarget } from '../save-music'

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
      readonly id: PieceId
      readonly editing: SongEditing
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

function mainTarget(songs: Songs, state: PiecesState, id: string): EditorTarget | undefined {
  const editing = songs.editing(id)
  if (editing) {
    const music = songMusic(songs, id)
    return music ? { kind: 'song', id, editing, music } : undefined
  }
  const entry = versionableEntry(id)
  if (!entry) return undefined
  const original =
    entry.kind === 'listing'
      ? asWritten(chartStart(pieceKey(entry), entry.meter))
      : writtenOriginal(entry)
  return { kind: 'version', id, entry, music: selectVersion(state, id) ?? original, original }
}

export function editorTarget(
  songs: Songs,
  state: PiecesState,
  id: string,
  ver?: string,
): EditorTarget | undefined {
  const main = mainTarget(songs, state, id)
  if (!main || !ver) return main
  const kept = selectSongVersions(state, id).list.find((each) => each.id === ver)
  const written = selectVersionMusic(state, id, ver)
  if (!written && kept?.changes) return undefined
  const music = written ?? (kept ? main.music : undefined)
  if (!music) return main
  if (main.kind === 'song') return { ...main, music: { ...music, title: main.music.title }, ver }
  if (main.kind === 'version') return { ...main, music, ver }
  return main
}

export const originalTarget = (
  original: ChartPiece,
  save: (music: PieceMusic) => void,
): EditorTarget => ({
  kind: 'original',
  id: original.id,
  entry: original,
  music: asWritten(musicOf(original)),
  save: (edited) => save(withOwnAccompaniment(original, edited)),
})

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

export function savedMusic(
  songs: Songs,
  state: PiecesState,
  target: EditorTarget,
): PieceMusic | undefined {
  if (target.kind === 'original' || target.kind === 'example') return undefined
  if (target.ver) return selectVersionMusic(state, target.id, target.ver)
  if (target.kind === 'version') return selectVersion(state, target.id) ?? target.original
  return songMusic(songs, target.id)
}

export const isShownInPlayer = (target: EditorTarget): boolean =>
  (target.kind === 'version' || target.kind === 'song') && target.ver === undefined

export const savingTo = (
  target: Exclude<EditorTarget, { kind: 'original' | 'example' }>,
): MusicTarget =>
  target.ver
    ? { kind: 'saved-version', id: target.id, version: target.ver }
    : target.kind === 'song'
      ? { kind: 'song', id: target.id, editing: target.editing }
      : { kind: 'version', id: target.id, original: target.original }
