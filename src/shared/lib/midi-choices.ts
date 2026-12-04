export const OCTAVE_SHIFTS = [-2, -1, 0, 1, 2] as const
export type OctaveShift = (typeof OCTAVE_SHIFTS)[number]

export const PEDAL_WAYS = ['normal', 'reversed'] as const
export type PedalWay = (typeof PEDAL_WAYS)[number]
