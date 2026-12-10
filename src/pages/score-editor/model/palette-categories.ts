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
  'text',
] as const
export type PaletteCategory = (typeof PALETTE_CATEGORIES)[number]
export const isPaletteCategory = isOneOf(PALETTE_CATEGORIES)

const ANY_ROW: readonly PaletteCategory[] = [
  'recent',
  'notes',
  'measures',
  'key',
  'time',
  'repeats',
  'text',
]

const categoryOpen = (category: PaletteCategory, layer: Layer): boolean =>
  ANY_ROW.includes(category) || layer !== 'chords'

export const RECENT_FROM: readonly PaletteCategory[] = [
  'notes',
  'pitch',
  'articulations',
  'ornaments',
  'dynamics',
  'text',
]

export const openCategories = (layer: Layer): readonly PaletteCategory[] =>
  PALETTE_CATEGORIES.filter((category) => categoryOpen(category, layer))

const ON_NOTES: readonly PaletteCategory[] = ['pitch', 'articulations', 'ornaments', 'dynamics']

export const needsNote = (category: PaletteCategory, chosen: boolean): boolean =>
  !chosen && ON_NOTES.includes(category)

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
