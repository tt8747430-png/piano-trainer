import { NOTE_VOICES } from '@/shared/lib/music'
import type { ScoreVoice, StaffId } from './types'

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
export const markIdsAt = (staff: StaffId, tick: number, kind: string): string[] =>
  NOTE_VOICES.map((layer) => markId(staff, tick, layer, kind))

export const pedalId = (tick: number): string => `ped-${tick}`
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
] as const
export type BarMarkKind = (typeof BAR_MARK_KINDS)[number]
export const barMarkId = (measure: number, kind: BarMarkKind): string => `bm-${measure}-${kind}`
