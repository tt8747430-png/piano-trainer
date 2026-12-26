import { offsetsWith, type Offset, type PartOffsets, type Tick } from '@/shared/lib/music'

export type Moves = Readonly<Record<string, PartOffsets>>

export const MOVE_REACH = 80
export const MOVE_STEP = 0.25

export const moveStepped = (by: number): number => Math.round(by / MOVE_STEP) * MOVE_STEP

export const moveReach = (by: number): number =>
  Math.max(-MOVE_REACH, Math.min(MOVE_REACH, Math.round(by)))

export type MarkPlaces = Readonly<Partial<Record<string, Offset>>>

export const LABEL = 'label'
export const TEXT = 'text'
export const SYMBOL = 'symbol'
export const ROW = 'row'
export const REST = 'rest'

export const TITLE_REF = 'title'
export const CREDITS_REF = 'credits'
export const CHORD_ROW_REF = 'chords'

export const noteRef = (layer: string, tick: Tick): string => `${layer}@${tick}`
export const pedalRef = (tick: Tick): string => `pedal@${tick}`
export const barRef = (bar: number): string => `bar@${bar}`
export const sectionRef = (section: number): string => `section@${section}`
export const chordRef = (tick: Tick): string => `chord@${tick}`
export const verseRef = (verse: number): string => `verse@${verse}`

export const labelRef = (label: { readonly section?: number }, bar: number): string =>
  label.section === undefined ? barRef(bar) : sectionRef(label.section)

export const ITEM_REF = /^(?:title|credits|chords|[a-z]+\d{0,3}@\d{1,8})$/
export const PART = /^[a-zA-Z][a-zA-Z0-9-]{0,40}$/

export const moveOf = (moves: Moves | undefined, ref: string, part: string): Offset | undefined =>
  moves?.[ref]?.[part]

export function movedTo(
  moves: Moves | undefined,
  ref: string,
  part: string,
  offset: Offset | null,
): Moves | undefined {
  const { [ref]: was, ...others } = moves ?? {}
  const parts = offsetsWith(was, part, offset)
  const next = parts ? { ...others, [ref]: parts } : others
  return Object.keys(next).length > 0 ? next : undefined
}

export const restPlace = (staff: string, tick: number): string => `rest-${staff}-${tick}`

export const REST_PLACE = /^rest-(\w+)-(\d+)$/

export interface MoveTarget {
  readonly ref: string
  readonly part: string
}
