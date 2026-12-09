import { isRecord } from '@/shared/lib'
import {
  CHORD_PRINT,
  DIMINISHEDS,
  MAJOR_SEVENTHS,
  MINORS,
  type ChordPrint,
} from '@/shared/lib/music'

interface Range {
  readonly min: number
  readonly max: number
  readonly step: number
  readonly standard: number
}

export const PAGE_SIZES = ['a4', 'a3', 'letter'] as const
export type PageSize = (typeof PAGE_SIZES)[number]
const PAGE_MM: Readonly<Record<PageSize, { width: number; height: number }>> = {
  a4: { width: 210, height: 297 },
  a3: { width: 297, height: 420 },
  letter: { width: 215.9, height: 279.4 },
}
export const ORIENTATIONS = ['portrait', 'landscape'] as const
export type Orientation = (typeof ORIENTATIONS)[number]

export const MARGIN_SIDES = ['top', 'bottom', 'left', 'right'] as const
export type MarginSide = (typeof MARGIN_SIDES)[number]
export type PageMargins = Readonly<Record<MarginSide, number>>

export const HIDE_EMPTY = ['never', 'afterFirst', 'always'] as const
export type HideEmpty = (typeof HIDE_EMPTY)[number]
export const MEASURE_NUMBERS = ['every', 'system', 'none'] as const
export type MeasureNumbers = (typeof MEASURE_NUMBERS)[number]
export const PAGE_NUMBERS = ['fromSecond', 'none'] as const
export type PageNumbers = (typeof PAGE_NUMBERS)[number]
export const LAST_LINES = ['never', 'pastHalf', 'always'] as const
export type LastLine = (typeof LAST_LINES)[number]
export const MUSIC_FONTS = ['Bravura', 'Petaluma', 'Leland'] as const
export type MusicFont = (typeof MUSIC_FONTS)[number]

export const STAFF_MM: Range = { min: 5, max: 9, step: 0.1, standard: 7 }
export const MARGIN_CM: Range = { min: 0, max: 5, step: 0.1, standard: 1.5 }
export const STAFF_SPACE: Range = { min: 2, max: 16, step: 0.5, standard: 6 }
export const SYSTEM_SPACE: Range = { min: 2, max: 16, step: 0.5, standard: 6 }
export const NOTE_SPACING: Range = { min: 0, max: 100, step: 5, standard: 50 }
export const BARS_PER_LINE = { min: 1, max: 8 } as const

export interface PieceLayout {
  readonly pageSize?: PageSize
  readonly orientation?: Orientation
  readonly margins?: PageMargins
  readonly staffSize?: number
  readonly staffSpace?: number
  readonly systemSpace?: number
  readonly noteSpacing?: number
  readonly barsPerLine?: number
  readonly measureNumbers?: MeasureNumbers
  readonly lastLine?: LastLine
  readonly pageNumbers?: PageNumbers
  readonly chordPrint?: ChordPrint
  readonly hideEmpty?: HideEmpty
  readonly font?: MusicFont
}

export type FullLayout = Required<Omit<PieceLayout, 'barsPerLine'>> & {
  readonly barsPerLine: number | null
}

const STANDARD_MARGINS: PageMargins = { top: 1.5, bottom: 1.5, left: 1.5, right: 1.5 }

export const STANDARD_LAYOUT: FullLayout = {
  pageSize: 'a4',
  orientation: 'portrait',
  margins: STANDARD_MARGINS,
  staffSize: STAFF_MM.standard,
  staffSpace: STAFF_SPACE.standard,
  systemSpace: SYSTEM_SPACE.standard,
  noteSpacing: NOTE_SPACING.standard,
  barsPerLine: null,
  measureNumbers: 'system',
  lastLine: 'pastHalf',
  pageNumbers: 'fromSecond',
  chordPrint: CHORD_PRINT,
  hideEmpty: 'never',
  font: 'Bravura',
}

function inRange(value: unknown, range: Range): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value)) return undefined
  const stepped = Math.round(value / range.step) * range.step
  return Math.round(Math.min(range.max, Math.max(range.min, stepped)) * 100) / 100
}

const oneOf = <T extends string>(choices: readonly T[], value: unknown): T | undefined =>
  choices.find((choice) => choice === value)

export const isBarsPerLine = (value: unknown): value is number =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= BARS_PER_LINE.min &&
  value <= BARS_PER_LINE.max

export function savedLayout(saved: unknown): PieceLayout | undefined {
  if (!isRecord(saved)) return undefined
  const kept: { -readonly [K in keyof PieceLayout]: PieceLayout[K] } = {}
  const keep = <K extends keyof PieceLayout>(key: K, value: PieceLayout[K] | undefined) => {
    const standard = STANDARD_LAYOUT[key]
    if (value !== undefined && JSON.stringify(value) !== JSON.stringify(standard)) kept[key] = value
  }
  keep('pageSize', oneOf(PAGE_SIZES, saved.pageSize))
  keep('orientation', oneOf(ORIENTATIONS, saved.orientation))
  if (isRecord(saved.margins)) {
    const margins = saved.margins
    const [top, bottom, left, right] = MARGIN_SIDES.map((side) => inRange(margins[side], MARGIN_CM))
    if (top !== undefined && bottom !== undefined && left !== undefined && right !== undefined)
      keep('margins', { top, bottom, left, right })
  }
  keep('staffSize', inRange(saved.staffSize, STAFF_MM))
  keep('staffSpace', inRange(saved.staffSpace, STAFF_SPACE))
  keep('systemSpace', inRange(saved.systemSpace, SYSTEM_SPACE))
  keep('noteSpacing', inRange(saved.noteSpacing, NOTE_SPACING))
  if (isBarsPerLine(saved.barsPerLine)) kept.barsPerLine = saved.barsPerLine
  keep('measureNumbers', oneOf(MEASURE_NUMBERS, saved.measureNumbers))
  keep('lastLine', oneOf(LAST_LINES, saved.lastLine))
  keep('pageNumbers', oneOf(PAGE_NUMBERS, saved.pageNumbers))
  if (isRecord(saved.chordPrint)) {
    const print = saved.chordPrint
    keep('chordPrint', {
      majorSeventh: oneOf(MAJOR_SEVENTHS, print.majorSeventh) ?? CHORD_PRINT.majorSeventh,
      minor: oneOf(MINORS, print.minor) ?? CHORD_PRINT.minor,
      diminished: oneOf(DIMINISHEDS, print.diminished) ?? CHORD_PRINT.diminished,
    })
  }
  keep('hideEmpty', oneOf(HIDE_EMPTY, saved.hideEmpty))
  keep('font', oneOf(MUSIC_FONTS, saved.font))
  return Object.keys(kept).length > 0 ? kept : undefined
}

export const fullLayout = (layout: PieceLayout | undefined): FullLayout => ({
  ...STANDARD_LAYOUT,
  ...layout,
  barsPerLine: layout?.barsPerLine ?? null,
})

export function pageMm(layout: PieceLayout | undefined): { width: number; height: number } {
  const { pageSize, orientation } = fullLayout(layout)
  const { width, height } = PAGE_MM[pageSize]
  return orientation === 'landscape' ? { width: height, height: width } : { width, height }
}

export const staffScale = (layout: PieceLayout | undefined): number =>
  (layout?.staffSize ?? STAFF_MM.standard) / STAFF_MM.standard
