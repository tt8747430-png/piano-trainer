export const TEXT_FONTS = ['serif', 'sans'] as const
export type TextFont = (typeof TEXT_FONTS)[number]
export interface PointRange {
  readonly min: number
  readonly max: number
  readonly step: number
  readonly standard: number
}

export const TEXT_PARTS = ['title', 'credits', 'words', 'chords', 'tempo'] as const
export type TextPart = (typeof TEXT_PARTS)[number]

export const TEXT_POINTS: Readonly<Record<TextPart, PointRange>> = {
  title: { min: 18, max: 48, step: 1, standard: 30 },
  credits: { min: 8, max: 20, step: 0.5, standard: 13 },
  words: { min: 8, max: 20, step: 0.5, standard: 13 },
  chords: { min: 8, max: 24, step: 0.5, standard: 15 },
  tempo: { min: 8, max: 20, step: 0.5, standard: 13 },
}

export interface PartStyle {
  readonly font: TextFont
  readonly size: number
}

export type TextStyle = Readonly<Record<TextPart, PartStyle>>

export const TEXT_STYLE: TextStyle = {
  title: { font: 'serif', size: 30 },
  credits: { font: 'serif', size: 13 },
  words: { font: 'serif', size: 13 },
  chords: { font: 'serif', size: 15 },
  tempo: { font: 'serif', size: 13 },
}

export const TEXT_FONT_NAMES: Readonly<Record<TextFont, string>> = {
  serif: 'Iowan Old Style',
  sans: 'Instrument Sans',
}

const FONT_FAMILIES: Readonly<Record<TextFont, string>> = {
  serif: 'var(--font-display)',
  sans: 'var(--font-sans)',
}

export const fontFamily = (font: TextFont): string => FONT_FAMILIES[font]
export const textFamily = (style: TextStyle, part: TextPart): string => fontFamily(style[part].font)
export const textScale = (style: TextStyle, part: TextPart): number =>
  style[part].size / TEXT_POINTS[part].standard
