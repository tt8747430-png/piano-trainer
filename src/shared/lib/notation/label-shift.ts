export interface LabelShift {
  readonly x: number
  readonly y: number
}

export type LabelShifts = Readonly<Record<string, LabelShift>>

export const LABEL_REACH = 80

export const labelReach = (by: number): number =>
  Math.max(-LABEL_REACH, Math.min(LABEL_REACH, Math.round(by)))

export type MarkPlaces = Readonly<Partial<Record<string, LabelShift>>>

export const barMarkKey = (kind: string, bar: number): string => `${kind}${bar}`

export const labelKey = (label: { readonly section?: number }, bar: number): string =>
  label.section === undefined ? `b${bar}` : `s${label.section}`

export const CHORD_ROW = 'chords'

export const chordKey = (tick: number): string => `chord${tick}`

export const restKey = (staff: string, tick: number): string => `rest-${staff}-${tick}`

export const REST_PLACE = /^rest-(\w+)-(\d+)$/
