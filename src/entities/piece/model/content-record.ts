import { isRecord } from '@/shared/lib'
import { musicOf, readMusic, withMusic, type PieceMusic } from './music'
import { parsePieceUpdate } from './piece-schema'
import { savedPiece } from './flows'
import { versionRenumbered } from './version-changes'
import { recordedFile } from './recording-file'
import { readNote } from './song-facts'
import { isDegreePiece, type ChartPiece, type Piece } from './types'

export function pieceRecordBody(piece: Piece): object {
  const body: object = isDegreePiece(piece) ? piece : savedPiece(piece)
  return piece.recordings
    ? { ...body, recordings: piece.recordings.map((each) => recordedFile(each)) }
    : body
}
export const pieceRecordMeta = (piece: Piece): Readonly<Record<string, unknown>> => ({
  title: piece.title,
  titleEn: piece.titleEn,
  titleRu: piece.titleRu,
  key: piece.key,
  meter: piece.meter,
})

export function originalWith(piece: ChartPiece, music: PieceMusic): ChartPiece {
  const { title: _title, ...written } = music
  const versions = piece.versions?.map((version) => ({
    ...version,
    changes: versionRenumbered(version.changes, piece, music),
  }))
  return { ...withMusic(piece, written), ...(versions ? { versions } : {}) }
}

function originalMusic(piece: ChartPiece, body: unknown): PieceMusic | undefined {
  const update = parsePieceUpdate(piece, body)
  if (!update.ok || isDegreePiece(update.value)) return undefined
  const music = musicOf(update.value)
  try {
    readMusic(music)
    return music
  } catch {
    return undefined
  }
}

export function originalPiece(piece: ChartPiece, body: unknown): ChartPiece | undefined {
  const music = originalMusic(piece, body)
  if (!music || !isRecord(body)) return undefined
  const written = body
  const { note: _note, ...unnoted } = originalWith(piece, music)
  const note = readNote(written.note)
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value : undefined)
  const titleEn = text(written.titleEn) ?? piece.titleEn
  const titleRu = text(written.titleRu) ?? piece.titleRu
  return {
    ...unnoted,
    title: text(written.title) ?? piece.title,
    ...(titleEn ? { titleEn } : {}),
    ...(titleRu ? { titleRu } : {}),
    ...(note ? { note } : {}),
  }
}
