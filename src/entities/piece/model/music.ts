import { sameValue } from '@/shared/lib'
import type { Chart, StaffMusic } from '@piano/music/arrangement'
import { chartOf, stavesOf } from './chart'
import { singsInAnyFlow } from './flows'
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
  | 'pianoAt'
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
    ...(piece.pianoAt === undefined ? {} : { pianoAt: piece.pianoAt }),
    ...(piece.hands === undefined ? {} : { hands: piece.hands }),
    ...(piece.ossia === undefined ? {} : { ossia: piece.ossia }),
    ...(piece.handSpans ? { handSpans: piece.handSpans } : {}),
    ...(piece.ossiaSpans ? { ossiaSpans: piece.ossiaSpans } : {}),
    ...(sung ? { lyrics: sung } : {}),
    ...(singsInAnyFlow(piece.lyrics, piece.flow) && on !== defaultLyricsStaff(piece)
      ? { lyricsOn: on }
      : {}),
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

type Music = Omit<PieceMusic, 'title'>
type OptionalMusic = {
  [Field in keyof Music]-?: undefined extends Music[Field] ? Field : never
}[keyof Music]

const NO_OPTIONAL_MUSIC = {
  timeSymbol: undefined,
  timeHidden: undefined,
  grouping: undefined,
  tempoUnit: undefined,
  tempoText: undefined,
  tempoTo: undefined,
  staves: undefined,
  leadSheet: undefined,
  pianoAt: undefined,
  hands: undefined,
  ossia: undefined,
  handSpans: undefined,
  ossiaSpans: undefined,
  lyrics: undefined,
  lyricsOn: undefined,
  words: undefined,
  pedal: undefined,
  header: undefined,
  notation: undefined,
  playback: undefined,
  players: undefined,
  groups: undefined,
  layouts: undefined,
  styles: undefined,
  flow: undefined,
} as const satisfies Record<OptionalMusic, undefined>

export const withMusic = (piece: ChartPiece, { title, ...music }: PieceMusic): ChartPiece =>
  retitled({ ...piece, ...NO_OPTIONAL_MUSIC, ...music }, title)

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
  sameValue(a.extra ?? {}, b.extra ?? {}) &&
  a.notes === b.notes &&
  sameValue(a.spans ?? [], b.spans ?? [])

export const sameMusic = (a: PieceMusic, b: PieceMusic): boolean =>
  a.title === b.title &&
  HEADER_FIELDS.every((field) => a.header?.[field] === b.header?.[field]) &&
  a.header?.endText === b.header?.endText &&
  sameValue(a.notation ?? {}, b.notation ?? {}) &&
  sameValue(a.players ?? [], b.players ?? []) &&
  sameValue(a.groups ?? [], b.groups ?? []) &&
  sameValue(a.layouts ?? {}, b.layouts ?? {}) &&
  sameValue(a.styles ?? {}, b.styles ?? {}) &&
  sameValue(a.flow ?? {}, b.flow ?? {}) &&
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
  a.pianoAt === b.pianoAt &&
  a.hands?.rh === b.hands?.rh &&
  a.hands?.lh === b.hands?.lh &&
  a.ossia?.rh === b.ossia?.rh &&
  a.ossia?.lh === b.ossia?.lh &&
  sameValue(a.handSpans ?? {}, b.handSpans ?? {}) &&
  sameValue(a.ossiaSpans ?? {}, b.ossiaSpans ?? {}) &&
  (a.lyrics ?? []).join('\n') === (b.lyrics ?? []).join('\n') &&
  a.lyricsOn === b.lyricsOn &&
  sameValue(a.words ?? [], b.words ?? []) &&
  (a.pedal ?? '') === (b.pedal ?? '') &&
  a.lines.length === b.lines.length &&
  a.lines.every((line, i) => line === b.lines[i])
