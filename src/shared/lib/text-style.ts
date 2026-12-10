export const TEXT_FONTS = ['serif', 'sans'] as const
export type TextFont = (typeof TEXT_FONTS)[number]
export interface PointRange {
  readonly min: number
  readonly max: number
  readonly step: number
  readonly standard: number
}

export const TITLE_PT: PointRange = { min: 18, max: 48, step: 1, standard: 30 }
export const CREDIT_PT: PointRange = { min: 8, max: 20, step: 0.5, standard: 13 }
export const WORD_PT: PointRange = { min: 8, max: 20, step: 0.5, standard: 13 }

export interface TextStyle {
  readonly font: TextFont
  readonly title: number
  readonly credits: number
  readonly words: number
}

export const TEXT_STYLE: TextStyle = { font: 'serif', title: 30, credits: 13, words: 13 }

export const TEXT_FONT_NAMES: Readonly<Record<TextFont, string>> = {
  serif: 'Iowan Old Style',
  sans: 'Instrument Sans',
}

const FONT_FAMILIES: Readonly<Record<TextFont, string>> = {
  serif: 'var(--font-display)',
  sans: 'var(--font-sans)',
}

export const textFamily = (style: TextStyle): string => FONT_FAMILIES[style.font]
export const titleScale = (style: TextStyle): number => style.title / TEXT_STYLE.title
export const creditScale = (style: TextStyle): number => style.credits / TEXT_STYLE.credits
export const wordScale = (style: TextStyle): number => style.words / TEXT_STYLE.words
