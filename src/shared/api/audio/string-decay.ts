import type { Midi } from '@piano/music'

export const stringDecay = (key: Midi): number => 1.5 + (4.5 * (108 - key)) / 87
