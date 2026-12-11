export const HAND_VELOCITY = 100

const LOUDEST = 0.3

const velocityIn = (value: number): number => Math.min(127, Math.max(1, Math.round(value)))

export const velocityGain = (velocity: number): number => LOUDEST * (velocity / 127) ** 2

export const gainVelocity = (gain: number): number => velocityIn(127 * Math.sqrt(gain / LOUDEST))

export const volumeGain = (percent: number): number => (percent / 100) ** 2
