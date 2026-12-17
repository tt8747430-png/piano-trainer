import type { LocalText } from '@/shared/i18n'
import type { DrumVoice, SheetMeter } from '@/shared/lib/arrangement'
import type { LeftFigureId, RightFigureId } from './types'

export const BAND_FAMILIES = [
  'pop',
  'rock',
  'ballad',
  'worship',
  'hymn',
  'hiphop',
  'disco',
  'funk',
  'reggae',
  'latin',
  'jazz',
  'blues',
  'classical',
] as const

export const STYLE_FAMILIES = [...BAND_FAMILIES, 'patterns'] as const
export type StyleFamily = (typeof STYLE_FAMILIES)[number]

export type WrittenGrid = Partial<Readonly<Record<DrumVoice, string>>>

export interface WrittenVariation {
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
  readonly bass?: string
  readonly drums?: WrittenGrid
  readonly fill?: { readonly bass?: string; readonly drums?: WrittenGrid }
  readonly crash?: boolean
}

export interface WrittenStyle {
  readonly id: string
  readonly family: Exclude<StyleFamily, 'patterns'>
  readonly name: LocalText
  readonly tempo: number
  readonly meter?: SheetMeter
  readonly swing?: boolean
  readonly bass?: 'bassElectric' | 'bassUpright'
  readonly variations: readonly WrittenVariation[]
}
