export const PLAYBACK_RANGE = {
  dynamicRange: { min: 50, max: 150, step: 5, standard: 100 },
  staccatoLength: { min: 20, max: 90, step: 5, standard: 50 },
  staccatissimoLength: { min: 10, max: 50, step: 5, standard: 25 },
  accentStress: { min: 100, max: 200, step: 5, standard: 130 },
} as const

export type PlaybackMeasure = keyof typeof PLAYBACK_RANGE

export const PLAYBACK_MEASURES = [
  'dynamicRange',
  'staccatoLength',
  'staccatissimoLength',
  'accentStress',
] satisfies readonly PlaybackMeasure[]

export type PlaybackOptions = Readonly<Partial<Record<PlaybackMeasure, number>>>
export type FullPlayback = Readonly<Record<PlaybackMeasure, number>>

export const fullPlayback = (options: PlaybackOptions | undefined): FullPlayback => ({
  dynamicRange: options?.dynamicRange ?? PLAYBACK_RANGE.dynamicRange.standard,
  staccatoLength: options?.staccatoLength ?? PLAYBACK_RANGE.staccatoLength.standard,
  staccatissimoLength: options?.staccatissimoLength ?? PLAYBACK_RANGE.staccatissimoLength.standard,
  accentStress: options?.accentStress ?? PLAYBACK_RANGE.accentStress.standard,
})

export const widenedLevel = (level: number, playback: FullPlayback): number =>
  1 + (level - 1) * (playback.dynamicRange / 100)
