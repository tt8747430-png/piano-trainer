import { type Key, OPEN_KEY_TEXT } from '@/shared/lib/music'
import type { Chart, StaffMusic } from '@/shared/lib/arrangement'
import { chartOf, stavesOf } from './chart'
import { HEADER_FIELDS } from './score-header'
import { printedHeader } from './song-facts'
import {
  defaultLyricsStaff,
  lyricsStaff,
  isDegreePiece,
  type ChartPiece,
  type KeyText,
  type Piece,
  type PieceStaff,
  type Section,
  type StaffName,
} from './types'

export interface PieceMusic extends Pick<
  ChartPiece,
  | 'key'
  | 'meter'
  | 'timeSymbol'
  | 'tempoUnit'
  | 'tempoText'
  | 'tempo'
  | 'tempoTo'
  | 'pattern'
  | 'sections'
  | 'staves'
  | 'leadSheet'
  | 'hands'
  | 'ossia'
  | 'lyrics'
  | 'lyricsOn'
  | 'words'
  | 'pedal'
  | 'header'
  | 'notation'
  | 'players'
  | 'groups'
  | 'layouts'
> {
  readonly title?: string
}

export function musicOf(piece: ChartPiece): PieceMusic {
  const staves = piece.staves?.length ? { staves: piece.staves } : {}
  const sung = piece.lyrics?.length ? piece.lyrics : undefined
  const on = lyricsStaff(piece)
  const header = printedHeader(piece)
  return {
    key: piece.key,
    meter: piece.meter,
    ...(piece.timeSymbol ? { timeSymbol: true } : {}),
    ...(piece.tempoUnit ? { tempoUnit: piece.tempoUnit } : {}),
    ...(piece.tempoText ? { tempoText: piece.tempoText } : {}),
    tempo: piece.tempo,
    ...(piece.tempoTo ? { tempoTo: piece.tempoTo } : {}),
    pattern: piece.pattern,
    sections: piece.sections,
    ...staves,
    ...(piece.leadSheet && staves.staves ? { leadSheet: true } : {}),
    ...(piece.hands === undefined ? {} : { hands: piece.hands }),
    ...(piece.ossia === undefined ? {} : { ossia: piece.ossia }),
    ...(sung ? { lyrics: sung } : {}),
    ...(sung && on !== defaultLyricsStaff(piece) ? { lyricsOn: on } : {}),
    ...(piece.words?.length ? { words: piece.words } : {}),
    ...(piece.pedal ? { pedal: piece.pedal } : {}),
    ...(header ? { header } : {}),
    ...(piece.notation ? { notation: piece.notation } : {}),
    ...(piece.players ? { players: piece.players } : {}),
    ...(piece.groups ? { groups: piece.groups } : {}),
    ...(piece.layouts ? { layouts: piece.layouts } : {}),
  }
}

export function readMusic(music: PieceMusic): { chart: Chart; staves: StaffMusic[] } {
  const piece: ChartPiece = { id: 'music', kind: 'song', title: '', ...music }
  return { chart: chartOf(piece), staves: stavesOf(piece) }
}

function retitled(entry: ChartPiece, title: string | undefined): ChartPiece {
  if (title === undefined) return entry
  const { titleEn: _en, titleRu: _ru, ...untranslated } = entry
  return { ...untranslated, title }
}

export const withMusic = (piece: ChartPiece, { title, ...music }: PieceMusic): ChartPiece =>
  retitled(
    {
      ...piece,
      ...music,
      staves: music.staves,
      leadSheet: music.leadSheet,
      hands: music.hands,
      ossia: music.ossia,
      lyrics: music.lyrics,
      lyricsOn: music.lyricsOn,
      words: music.words,
      pedal: music.pedal,
      header: music.header,
      notation: music.notation,
      players: music.players,
      groups: music.groups,
      layouts: music.layouts,
    },
    title,
  )

export const pieceInVersion = (piece: Piece, music: PieceMusic | undefined): Piece =>
  music && !isDegreePiece(piece) ? withMusic(piece, music) : piece

const sameText = (a: { en: string; ru: string } | undefined, b: typeof a) =>
  a?.en === b?.en && a?.ru === b?.ru

const sameName = (a: StaffName | undefined, b: StaffName | undefined) =>
  typeof a === 'object' && typeof b === 'object' ? sameText(a, b) : a === b

const sameStaff = (a: PieceStaff, b: PieceStaff) =>
  sameName(a.name, b.name) &&
  (a.clef ?? 'treble') === (b.clef ?? 'treble') &&
  (a.transposition ?? 0) === (b.transposition ?? 0) &&
  a.notes === b.notes

const sameSection = (a: Section, b: Section) =>
  a.kind === b.kind &&
  a.n === b.n &&
  a.label === b.label &&
  a.last === b.last &&
  sameText(a.detail, b.detail) &&
  a.key === b.key &&
  a.meter === b.meter &&
  a.pattern === b.pattern &&
  a.lines.length === b.lines.length &&
  a.lines.every((line, i) => line === b.lines[i])

export const sameMusic = (a: PieceMusic, b: PieceMusic): boolean =>
  a.title === b.title &&
  HEADER_FIELDS.every((field) => a.header?.[field] === b.header?.[field]) &&
  a.header?.endText === b.header?.endText &&
  JSON.stringify(a.notation ?? {}) === JSON.stringify(b.notation ?? {}) &&
  JSON.stringify(a.players ?? []) === JSON.stringify(b.players ?? []) &&
  JSON.stringify(a.groups ?? []) === JSON.stringify(b.groups ?? []) &&
  JSON.stringify(a.layouts ?? {}) === JSON.stringify(b.layouts ?? {}) &&
  a.key === b.key &&
  a.meter === b.meter &&
  (a.timeSymbol ?? false) === (b.timeSymbol ?? false) &&
  a.tempoUnit === b.tempoUnit &&
  a.tempoText === b.tempoText &&
  a.tempo === b.tempo &&
  a.tempoTo === b.tempoTo &&
  a.pattern === b.pattern &&
  (a.staves?.length ?? 0) === (b.staves?.length ?? 0) &&
  (a.staves ?? []).every((staff, i) => {
    const other = b.staves?.[i]
    return other !== undefined && sameStaff(staff, other)
  }) &&
  (a.leadSheet ?? false) === (b.leadSheet ?? false) &&
  a.hands?.rh === b.hands?.rh &&
  a.hands?.lh === b.hands?.lh &&
  a.ossia?.rh === b.ossia?.rh &&
  a.ossia?.lh === b.ossia?.lh &&
  (a.lyrics ?? []).join('\n') === (b.lyrics ?? []).join('\n') &&
  a.lyricsOn === b.lyricsOn &&
  JSON.stringify(a.words ?? []) === JSON.stringify(b.words ?? []) &&
  (a.pedal ?? '') === (b.pedal ?? '') &&
  a.sections.length === b.sections.length &&
  a.sections.every((section, i) => {
    const other = b.sections[i]
    return other !== undefined && sameSection(section, other)
  })

const KEY_ACCIDENTALS = { [-1]: 'b', 0: '', 1: '#' } as const

export function keyText(key: Key): KeyText {
  if (key.open) return OPEN_KEY_TEXT
  const { letter, accidental } = key.tonic
  if (accidental !== -1 && accidental !== 0 && accidental !== 1) {
    throw new RangeError(`No key is written on ${letter} with ${accidental} accidentals`)
  }
  return `${letter}${KEY_ACCIDENTALS[accidental]}${key.minor ? 'm' : ''}`
}
