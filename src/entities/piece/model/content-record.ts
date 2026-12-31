import { isRecord } from '@/shared/lib'
import { musicOf, readMusic, type PieceMusic } from './music'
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
  const {
    key: _key,
    meter: _meter,
    timeSymbol: _timeSymbol,
    timeHidden: _timeHidden,
    grouping: _grouping,
    tempoUnit: _tempoUnit,
    tempoText: _tempoText,
    tempo: _tempo,
    tempoTo: _tempoTo,
    pattern: _pattern,
    lines: _lines,
    staves: _staves,
    leadSheet: _leadSheet,
    pianoAt: _pianoAt,
    hands: _hands,
    ossia: _ossia,
    lyrics: _lyrics,
    lyricsOn: _lyricsOn,
    words: _words,
    pedal: _pedal,
    header: _header,
    notation: _notation,
    players: _players,
    groups: _groups,
    layouts: _layouts,
    flow: _flow,
    ...own
  } = piece
  const { title: _title, ...written } = music
  const versions = piece.versions?.map((version) => ({
    ...version,
    changes: versionRenumbered(version.changes, piece, music),
  }))
  return { ...own, ...written, ...(versions ? { versions } : {}) }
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
  const { note: _note, ...withMusic } = originalWith(piece, music)
  const note = readNote(written.note)
  const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value : undefined)
  const titleEn = text(written.titleEn) ?? piece.titleEn
  const titleRu = text(written.titleRu) ?? piece.titleRu
  return {
    ...withMusic,
    title: text(written.title) ?? piece.title,
    ...(titleEn ? { titleEn } : {}),
    ...(titleRu ? { titleRu } : {}),
    ...(note ? { note } : {}),
  }
}
