import type { Chart, StaffMusic } from '@/shared/lib/arrangement'
import { chartOf, stavesOf } from './chart'
import { HEADER_FIELDS } from './score-header'
import { printedHeader } from './song-facts'
import {
  defaultLyricsStaff,
  lyricsStaff,
  isDegreePiece,
  type ChartPiece,
  type Piece,
  type PieceStaff,
  type StaffName,
} from './types'

export interface PieceMusic extends Pick<
  ChartPiece,
  | 'key'
  | 'meter'
  | 'timeSymbol'
  | 'timeHidden'
  | 'grouping'
  | 'tempoUnit'
  | 'tempoText'
  | 'tempo'
  | 'tempoTo'
  | 'pattern'
  | 'lines'
  | 'staves'
  | 'leadSheet'
  | 'hands'
  | 'ossia'
  | 'handSpans'
  | 'ossiaSpans'
  | 'lyrics'
  | 'lyricsOn'
  | 'words'
  | 'pedal'
  | 'header'
  | 'notation'
  | 'playback'
  | 'players'
  | 'groups'
  | 'layouts'
  | 'styles'
  | 'flow'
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
    ...(piece.timeHidden ? { timeHidden: true } : {}),
    ...(piece.grouping ? { grouping: piece.grouping } : {}),
    ...(piece.tempoUnit ? { tempoUnit: piece.tempoUnit } : {}),
    ...(piece.tempoText ? { tempoText: piece.tempoText } : {}),
    tempo: piece.tempo,
    ...(piece.tempoTo ? { tempoTo: piece.tempoTo } : {}),
    pattern: piece.pattern,
    lines: piece.lines,
    ...staves,
    ...(piece.leadSheet && staves.staves ? { leadSheet: true } : {}),
    ...(piece.hands === undefined ? {} : { hands: piece.hands }),
    ...(piece.ossia === undefined ? {} : { ossia: piece.ossia }),
    ...(piece.handSpans ? { handSpans: piece.handSpans } : {}),
    ...(piece.ossiaSpans ? { ossiaSpans: piece.ossiaSpans } : {}),
    ...(sung ? { lyrics: sung } : {}),
    ...(sung && on !== defaultLyricsStaff(piece) ? { lyricsOn: on } : {}),
    ...(piece.words?.length ? { words: piece.words } : {}),
    ...(piece.pedal ? { pedal: piece.pedal } : {}),
    ...(header ? { header } : {}),
    ...(piece.notation ? { notation: piece.notation } : {}),
    ...(piece.playback ? { playback: piece.playback } : {}),
    ...(piece.players ? { players: piece.players } : {}),
    ...(piece.groups ? { groups: piece.groups } : {}),
    ...(piece.layouts ? { layouts: piece.layouts } : {}),
    ...(piece.styles ? { styles: piece.styles } : {}),
    ...(piece.flow ? { flow: piece.flow } : {}),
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
      grouping: music.grouping,
      staves: music.staves,
      leadSheet: music.leadSheet,
      hands: music.hands,
      ossia: music.ossia,
      handSpans: music.handSpans,
      ossiaSpans: music.ossiaSpans,
      lyrics: music.lyrics,
      lyricsOn: music.lyricsOn,
      words: music.words,
      pedal: music.pedal,
      header: music.header,
      notation: music.notation,
      players: music.players,
      groups: music.groups,
      layouts: music.layouts,
      styles: music.styles,
      flow: music.flow,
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
  a.notes === b.notes &&
  JSON.stringify(a.spans ?? []) === JSON.stringify(b.spans ?? [])

export const sameMusic = (a: PieceMusic, b: PieceMusic): boolean =>
  a.title === b.title &&
  HEADER_FIELDS.every((field) => a.header?.[field] === b.header?.[field]) &&
  a.header?.endText === b.header?.endText &&
  JSON.stringify(a.notation ?? {}) === JSON.stringify(b.notation ?? {}) &&
  JSON.stringify(a.players ?? []) === JSON.stringify(b.players ?? []) &&
  JSON.stringify(a.groups ?? []) === JSON.stringify(b.groups ?? []) &&
  JSON.stringify(a.layouts ?? {}) === JSON.stringify(b.layouts ?? {}) &&
  JSON.stringify(a.styles ?? {}) === JSON.stringify(b.styles ?? {}) &&
  JSON.stringify(a.flow ?? {}) === JSON.stringify(b.flow ?? {}) &&
  a.key === b.key &&
  a.meter === b.meter &&
  (a.timeSymbol ?? false) === (b.timeSymbol ?? false) &&
  (a.timeHidden ?? false) === (b.timeHidden ?? false) &&
  (a.grouping ?? []).join('+') === (b.grouping ?? []).join('+') &&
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
  JSON.stringify(a.handSpans ?? {}) === JSON.stringify(b.handSpans ?? {}) &&
  JSON.stringify(a.ossiaSpans ?? {}) === JSON.stringify(b.ossiaSpans ?? {}) &&
  (a.lyrics ?? []).join('\n') === (b.lyrics ?? []).join('\n') &&
  a.lyricsOn === b.lyricsOn &&
  JSON.stringify(a.words ?? []) === JSON.stringify(b.words ?? []) &&
  (a.pedal ?? '') === (b.pedal ?? '') &&
  a.lines.length === b.lines.length &&
  a.lines.every((line, i) => line === b.lines[i])
