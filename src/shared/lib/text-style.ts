export const TEXT_FONTS = ['serif', 'sans'] as const
export type TextFont = (typeof TEXT_FONTS)[number]
export const TITLE_SIZES = [24, 30, 36] as const
export const CREDIT_SIZES = [11, 13, 15] as const
export const WORD_SIZES = [11, 13, 15] as const

export interface TextStyle {
  readonly font: TextFont
  readonly title: (typeof TITLE_SIZES)[number]
  readonly credits: (typeof CREDIT_SIZES)[number]
  readonly words: (typeof WORD_SIZES)[number]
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
