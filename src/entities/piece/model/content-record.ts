import { isRecord } from '@/shared/lib'
import { parseKey } from '@/shared/lib/music'
import { factsOf } from './facts'
import { musicOf, readMusic, type PieceMusic } from './music'
import { readNote } from './song-facts'
import {
  isPiece,
  isSongCollectionId,
  type ChartPiece,
  type Entry,
  type Piece,
  type SongCollectionId,
} from './types'

export function updatesPiece(entry: Entry, body: unknown): body is Piece {
  if (!isRecord(body)) return false
  const update = body
  return (
    isPiece(entry) &&
    update.id === entry.id &&
    update.kind === entry.kind &&
    typeof update.key === 'string' &&
    Boolean(parseKey(update.key)) &&
    typeof update.meter === 'string' &&
    ('sections' in update ? Array.isArray(update.sections) : 'progression' in update)
  )
}

export interface MadeSong extends ChartPiece {
  readonly collection: SongCollectionId
}

export function readsAsMadeSong(id: string, body: unknown): body is MadeSong {
  if (!isRecord(body)) return false
  const song = body
  return (
    song.id === id &&
    song.kind === 'song' &&
    isSongCollectionId(song.collection) &&
    typeof song.title === 'string' &&
    song.title.trim() !== '' &&
    typeof song.key === 'string' &&
    Boolean(parseKey(song.key)) &&
    typeof song.meter === 'string' &&
    typeof song.tempo === 'number' &&
    typeof song.pattern === 'string' &&
    Array.isArray(song.sections)
  )
}

export function pieceRecordBody(piece: Piece): unknown {
  if (!('recording' in piece) || !piece.recording) return piece
  const { src: _src, ...recording } = piece.recording
  return { ...piece, recording }
}

export const pieceRecordMeta = (piece: Piece): Readonly<Record<string, unknown>> => ({
  title: piece.title,
  titleEn: piece.titleEn,
  titleRu: piece.titleRu,
  key: piece.key,
  meter: piece.meter,
  facts: factsOf(piece),
})

export function originalWith(piece: ChartPiece, music: PieceMusic): ChartPiece {
  const {
    key: _key,
    meter: _meter,
    timeSymbol: _timeSymbol,
    tempoUnit: _tempoUnit,
    tempoText: _tempoText,
    tempo: _tempo,
    tempoTo: _tempoTo,
    pattern: _pattern,
    sections: _sections,
    staves: _staves,
    leadSheet: _leadSheet,
    hands: _hands,
    ossia: _ossia,
    lyrics: _lyrics,
    lyricsOn: _lyricsOn,
    words: _words,
    pedal: _pedal,
    header: _header,
    layout: _layout,
    ...own
  } = piece
  const { title: _title, ...written } = music
  return { ...own, ...written }
}

function originalMusic(piece: ChartPiece, body: unknown): PieceMusic | undefined {
  if (!updatesPiece(piece, body) || !('sections' in body)) return undefined
  const music = musicOf(body)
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
