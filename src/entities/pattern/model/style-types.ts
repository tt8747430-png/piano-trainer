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
