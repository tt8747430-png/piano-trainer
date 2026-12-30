import { isOneOf } from '@piano/ui/lib'
import { type BarMarkChoice } from './bar-marks'
import { type Layer } from '@/entities/piece'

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
  'bars',
  'holds',
  'techniques',
  'lines',
  'comments',
  'proofreading',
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
  'bars',
  'holds',
  'techniques',
  'lines',
  'comments',
  'proofreading',
] as const satisfies readonly PaletteCategory[]
export const isNotationCategory = isOneOf(NOTATION_CATEGORIES)

const ANY_ROW: readonly PaletteCategory[] = [
  'recent',
  'notes',
  'bars',
  'key',
  'time',
  'repeats',
  'comments',
  'proofreading',
  'text',
]

const ON_NOTES: readonly PaletteCategory[] = [
  'pitch',
  'articulations',
  'ornaments',
  'techniques',
  'lines',
]

const IN_PART_ON_NOTES: readonly PaletteCategory[] = [
  'tempo',
  'dynamics',
  'holds',
  'comments',
  'text',
]

export const marksNotesInPart = (category: PaletteCategory): boolean =>
  IN_PART_ON_NOTES.includes(category)

type CategoryWait = 'onStaff' | 'chooseNote'

export function categoryWait(
  category: PaletteCategory,
  layer: Layer,
  chosen: boolean,
): CategoryWait | null {
  if (layer === 'chords' && !ANY_ROW.includes(category)) return 'onStaff'
  if (!chosen && ON_NOTES.includes(category)) return 'chooseNote'
  return null
}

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
