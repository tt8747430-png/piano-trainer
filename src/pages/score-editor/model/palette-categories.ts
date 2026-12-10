import type { Layer } from '@/features/score-editor'
import { isOneOf } from '@/shared/lib'
import type { BarMarkChoice } from '@/features/score-editor'

export const PALETTE_CATEGORIES = [
  'recent',
  'notes',
  'pitch',
  'articulations',
  'clef',
  'key',
  'time',
  'tempo',
  'dynamics',
  'ornaments',
  'repeats',
  'measures',
  'holds',
  'techniques',
  'lines',
  'text',
] as const
export type PaletteCategory = (typeof PALETTE_CATEGORIES)[number]
export const isPaletteCategory = isOneOf(PALETTE_CATEGORIES)

export const NOTATION_CATEGORIES = [
  'clef',
  'key',
  'time',
  'tempo',
  'dynamics',
  'ornaments',
  'repeats',
  'measures',
  'holds',
  'techniques',
  'lines',
] as const satisfies readonly PaletteCategory[]
export type NotationCategory = (typeof NOTATION_CATEGORIES)[number]
export const isNotationCategory = isOneOf(NOTATION_CATEGORIES)

export const NOTES_CATEGORIES = [
  'recent',
  'notes',
  'pitch',
  'articulations',
  'text',
] as const satisfies readonly PaletteCategory[]

const ANY_ROW: readonly PaletteCategory[] = [
  'recent',
  'notes',
  'measures',
  'key',
  'time',
  'repeats',
  'text',
]

export const RECENT_FROM: readonly PaletteCategory[] = [
  'notes',
  'pitch',
  'articulations',
  'ornaments',
  'dynamics',
  'holds',
  'techniques',
  'lines',
  'text',
]

const ON_NOTES: readonly PaletteCategory[] = [
  'pitch',
  'articulations',
  'ornaments',
  'dynamics',
  'holds',
  'techniques',
  'lines',
]

export type CategoryWait = 'onStaff' | 'chooseNote'

export function categoryWait(
  category: PaletteCategory,
  layer: Layer,
  chosen: boolean,
): CategoryWait | null {
  if (layer === 'chords' && !ANY_ROW.includes(category)) return 'onStaff'
  if (!chosen && ON_NOTES.includes(category)) return 'chooseNote'
  return null
}

export const JUMP_SIGNS = {
  segno: '\u{1D10B}',
} as const satisfies Partial<Readonly<Record<BarMarkChoice, string>>>
export const JUMP_WORDS = {
  toCoda: 'To Coda',
  fine: 'Fine',
  dc: 'D.C.',
  'dc-fine': 'D.C. al Fine',
  'dc-coda': 'D.C. al Coda',
  ds: 'D.S.',
  'ds-fine': 'D.S. al Fine',
  'ds-coda': 'D.S. al Coda',
} as const satisfies Partial<Readonly<Record<BarMarkChoice, string>>>
type JumpWords = keyof typeof JUMP_WORDS
export const isJumpWords = (value: unknown): value is JumpWords =>
  typeof value === 'string' && Object.hasOwn(JUMP_WORDS, value)
