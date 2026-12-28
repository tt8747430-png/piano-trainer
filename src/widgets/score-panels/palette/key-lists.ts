import type { PaletteCommand } from './faces/command-faces'

export const ARTICULATIONS = [
  'score/articulation-accent',
  'score/articulation-staccato',
  'score/articulation-marcato',
  'score/articulation-tenuto',
  'score/articulation-stress',
  'score/articulation-staccatissimo',
  'score/articulation-unstress',
  'score/articulation-portato',
  'score/clear-articulations',
] as const satisfies readonly PaletteCommand[]

export const ACCIDENTALS = [
  'score/accidental-natural',
  'score/accidental-flat',
  'score/accidental-sharp',
] as const satisfies readonly PaletteCommand[]

export const OCTAVE_LINES = [
  'score/line-8va',
  'score/line-8vb',
  'score/line-15ma',
  'score/line-15mb',
  'score/line-22ma',
  'score/line-22mb',
] as const satisfies readonly PaletteCommand[]
