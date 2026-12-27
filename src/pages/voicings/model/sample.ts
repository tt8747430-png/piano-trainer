import { midi, pitchClass, type Shape } from '@piano/music'

export const SAMPLE: Shape = { keys: [55, 60, 64, 71].map((key) => midi(key)), root: pitchClass(0) }
