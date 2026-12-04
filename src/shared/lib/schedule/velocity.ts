export const HAND_VELOCITY = 100

export const TOUCHES = ['light', 'normal', 'heavy'] as const
export type Touch = (typeof TOUCHES)[number]

const LOUDEST = 0.3

const TOUCH_EXPONENT: Readonly<Record<Touch, number>> = { light: 0.7, normal: 1, heavy: 1.4 }

const velocityIn = (value: number): number => Math.min(127, Math.max(1, Math.round(value)))

export const velocityGain = (velocity: number): number => LOUDEST * (velocity / 127) ** 2

export const touchVelocity = (velocity: number, touch: Touch): number =>
  velocityIn(1 + 126 * ((velocityIn(velocity) - 1) / 126) ** TOUCH_EXPONENT[touch])

export const gainVelocity = (gain: number): number => velocityIn(127 * Math.sqrt(gain / LOUDEST))

export const volumeGain = (percent: number): number => (percent / 100) ** 2
