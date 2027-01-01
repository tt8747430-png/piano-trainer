import { NOTE_VOICES, SIDE_PEDALS, type NoteVoice, type SidePedal } from '@piano/music'
import { isStaffId, type ScoreVoice, type StaffId } from './types'

const STAFF_CLASS = 'of-'
export const staffClass = (staff: StaffId): string => `${STAFF_CLASS}${staff}`
export const staffOfClass = (name: string): StaffId | null => {
  const staff = name.startsWith(STAFF_CLASS) ? name.slice(STAFF_CLASS.length) : undefined
  return isStaffId(staff) ? staff : null
}

export const layerNumber = (voice: ScoreVoice, index: number): number => voice.voice ?? index + 1

export const noteId = (staff: StaffId, tick: number, layer: number, index: number): string =>
  `n-${staff}-${tick}-${layer}-${index}`
export const chordId = (staff: StaffId, tick: number, layer: number): string =>
  `c-${staff}-${tick}-${layer}`
export const restId = (staff: StaffId, tick: number, layer: number, hidden = false): string =>
  `${hidden ? 'h' : 'r'}-${staff}-${tick}-${layer}`
export const graceId = (staff: StaffId, tick: number, layer: number, index: number): string =>
  `g-${staff}-${tick}-${layer}-${index}`
export const verseId = (staff: StaffId, tick: number, layer: number, verse: number): string =>
  `v-${staff}-${tick}-${layer}-${verse}`
export const markId = (staff: StaffId, tick: number, layer: number, kind: string): string =>
  `k-${staff}-${tick}-${layer}-${kind}`
export const voiceOfLayer = (layer: string | undefined): NoteVoice | undefined =>
  NOTE_VOICES.find((each) => each === Number(layer))

const MARK_ID = /^k-([^-]+)-(-?\d+)-(\d+)-(.+)$/
export const markOfId = (
  id: string,
): {
  readonly staff: StaffId
  readonly tick: number
  readonly voice: NoteVoice
  readonly kind: string
} | null => {
  const [, staff, tick, layer, kind] = MARK_ID.exec(id) ?? []
  const voice = voiceOfLayer(layer)
  return isStaffId(staff) && voice && kind !== undefined
    ? { staff, tick: Number(tick), voice, kind }
    : null
}
export const spanKindId = (kind: string, to: number): string => `${kind}_${to}`

export const suspendedRow = (row: number): string => `suspended-${row}`
export const RESOLUTION = 'resolution'
export const resolutionId = (
  {
    staff,
    from,
    to,
    voice,
  }: {
    readonly staff: StaffId
    readonly from: number
    readonly to: number
    readonly voice: NoteVoice
  },
  alone: boolean,
): string => markId(staff, from, voice, alone ? 'figures' : spanKindId('figures', to))

export const markIdsAt = (
  staff: StaffId,
  tick: number,
  kind: string,
  { to, voice }: { readonly to?: number | undefined; readonly voice?: NoteVoice | undefined } = {},
): string[] =>
  (voice ? [voice] : NOTE_VOICES).map((layer) =>
    markId(staff, tick, layer, to === undefined ? kind : spanKindId(kind, to)),
  )

export type PedalMark = 'pedal' | SidePedal

export const pedalMarkOf = (pedal: SidePedal | undefined): PedalMark => pedal ?? 'pedal'

export const sideOfMark = (kind: PedalMark): SidePedal | undefined =>
  kind === 'pedal' ? undefined : kind

export const isPedalMark = (kind: string): kind is PedalMark =>
  kind === 'pedal' || SIDE_PEDALS.some((each) => each === kind)

export const pedalId = (tick: number, kind: PedalMark = 'pedal'): string => `ped-${kind}-${tick}`

export function pedalOfId(id: string): { readonly tick: number; readonly kind: PedalMark } | null {
  const [, kind = '', tick] = /^ped-([a-z-]+?)-(-?\d+)$/.exec(id) ?? []
  return tick !== undefined && isPedalMark(kind) ? { tick: Number(tick), kind } : null
}
export const harmId = (tick: number): string => `harm-${tick}`
export const BAR_MARK_KINDS = [
  'rehearsal',
  'segno',
  'coda',
  'times',
  'fine',
  'barFermata',
  'toCoda',
  'jump',
  'ending',
  'barRepeat',
  'multiRest',
  'counted',
  'tempo',
  'barline',
] as const
export type BarMarkKind = (typeof BAR_MARK_KINDS)[number]
export const changeLabelId = (measure: number, kind: string, nth: number): string =>
  `cl-${measure}-${kind}-${nth}`
export const barMarkId = (measure: number, kind: BarMarkKind, nth = 0): string =>
  `bm-${measure}-${kind}${nth > 0 ? `-${nth}` : ''}`

export const MID_BARLINE_PREFIX = 'mb'
export const midBarlineId = (measure: number, nth: number, staff: number): string =>
  `${MID_BARLINE_PREFIX}-${measure}-${nth}-${staff}`

const CLEF_PREFIX = 'clef'
export const clefId = (bar: number, staff: number): string => `${CLEF_PREFIX}-${bar}-${staff}`
export const clefBarOf = (id: string): number | null => {
  const [prefix, bar] = id.split('-')
  return prefix === CLEF_PREFIX && bar !== undefined ? Number(bar) : null
}

export const TUPLET_PREFIX = 'tu'
export const tupletId = (staff: StaffId, tick: number, layer: number, num: number): string =>
  `${TUPLET_PREFIX}-${staff}-${layer}-${tick}-${num}`
export const tupletOfId = (
  id: string,
): {
  readonly staff: StaffId
  readonly tick: number
  readonly voice: NoteVoice
  readonly num: number
} | null => {
  const [prefix, staff, layer, tick, count] = id.split('-')
  const num = Number(count)
  const from = Number(tick)
  const voice = voiceOfLayer(layer)
  return prefix === TUPLET_PREFIX &&
    isStaffId(staff) &&
    voice &&
    Number.isInteger(num) &&
    !Number.isNaN(from)
    ? { staff, tick: from, voice, num }
    : null
}

export const liftBeamId = (
  staff: StaffId,
  tick: number,
  layer: number,
  head: number,
  tail: number,
): string => `lift-${head}_${tail}-${staff}-${layer}-${tick}`
export const featherBeamId = (
  staff: StaffId,
  tick: number,
  layer: number,
  form: 'acc' | 'rit',
): string => `feather-${form}-${staff}-${layer}-${tick}`
