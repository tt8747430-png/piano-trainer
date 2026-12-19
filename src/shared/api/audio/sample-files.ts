export const SAMPLE_SETS = {
  piano: 'piano',
  pianoLight: 'piano-light',
  electricPiano: 'electric-piano',
  organ: 'organ',
  churchOrgan: 'organ-church',
  bassElectric: 'bass-electric',
  bassUpright: 'bass-upright',
  drums: 'drums',
  brushes: 'drums-brushes',
} as const

export const SAMPLES_BASE = '/samples/'
export const SAMPLE_MANIFEST = 'manifest.json'
export const PIANO_SAMPLES_CACHE = 'samples-piano'
export const CHOSEN_SAMPLES_CACHE = 'samples-chosen'
export const CHOSEN_SAMPLE_SETS = [
  SAMPLE_SETS.electricPiano,
  SAMPLE_SETS.organ,
  SAMPLE_SETS.churchOrgan,
] as const
export const SAMPLE_MANIFESTS_CACHE = 'samples-manifests'
