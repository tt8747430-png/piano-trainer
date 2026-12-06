import type { LocalText } from '@/shared/i18n'
import { TRANSPOSITION_RANGE } from '@/shared/lib/music'

export const BAND_PARTS = ['piano', 'bass', 'drums'] as const

export interface PartLevel {
  readonly on: boolean
  readonly level: number
}

export const COUNT_INS = [0, 1, 2] as const
export type CountIn = (typeof COUNT_INS)[number]

export interface ChordSheetSettings {
  readonly piano: PartLevel
  readonly bass: PartLevel
  readonly drums: PartLevel
  readonly countIn: CountIn
  readonly click: boolean
  readonly plays: number
  readonly volume: number
  readonly transpose: number
}

export const DEFAULT_SHEET_SETTINGS: ChordSheetSettings = {
  piano: { on: true, level: 80 },
  bass: { on: true, level: 70 },
  drums: { on: true, level: 70 },
  countIn: 1,
  click: false,
  plays: 0,
  volume: 80,
  transpose: 0,
}

export const SHEET_TEMPO = { min: 40, max: 240 } as const
export const SHEET_PLAYS = 8
export const TRANSPOSE_RANGE = TRANSPOSITION_RANGE

export interface ChordSheetEntry {
  readonly text: string
  readonly draft: string | null
  readonly style: string
  readonly tempo: number
  readonly settings: ChordSheetSettings
}

export interface OnlineLink {
  readonly id: string
  readonly canEdit: boolean
  readonly mine: boolean
  readonly revision: number
  readonly unsent: boolean
}

export interface SavedChordSheet extends ChordSheetEntry {
  readonly id: string
  readonly name: string
  readonly online: OnlineLink | null
}

export interface ChordSheetSong {
  readonly id: string
  readonly name: string
  readonly by: string
  readonly text: string
  readonly tempo: number
  readonly version?: LocalText
}

export const MOST_SHEETS = 100
export const SHEET_NAME_MAX = 60

export function sheetName(name: string): string | null {
  const trimmed = name.trim()
  return trimmed.length > 0 && trimmed.length <= SHEET_NAME_MAX ? trimmed : null
}
