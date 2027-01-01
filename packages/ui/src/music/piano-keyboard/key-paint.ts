import type { KeyFill } from './key-look'

interface KeyPaint {
  readonly rest: string
  readonly own: string
  readonly down: string
  readonly ink: string
}

const INK = 'var(--ink)'

const steady = (paint: string, ink = INK): KeyPaint => ({
  rest: paint,
  own: paint,
  down: paint,
  ink,
})

const PLAYED = 'var(--play)'
const sounds = (rest: string, ink = INK): KeyPaint => ({
  rest,
  own: rest,
  down: PLAYED,
  ink,
})

const washed = (rest: string, own: string): KeyPaint => ({ rest, own, down: own, ink: INK })

const CHOSEN = sounds('var(--primary)', 'var(--primary-foreground)')

export const KEY_PAINT: Readonly<Record<KeyFill, KeyPaint>> = {
  white: sounds('var(--key-white)'),
  black: sounds(INK, 'var(--paper)'),
  selected: CHOSEN,
  played: steady(PLAYED),
  right: steady('var(--tint-green-solid)'),
  wrong: steady('var(--destructive)', 'var(--destructive-foreground)'),
  root: steady('var(--role-root)'),
  '3rd': steady('var(--role-3rd)'),
  '5th': steady('var(--role-5th)'),
  '7th': steady('var(--role-7th)'),
  '9th': steady('var(--role-9th)'),
  '11th': steady('var(--role-11th)'),
  '13th': steady('var(--role-13th)'),
  rh: washed('var(--hand-rh-wash)', 'var(--hand-rh)'),
  lh: washed('var(--hand-lh-wash)', 'var(--hand-lh)'),
  staff: washed('var(--hand-staff-wash)', 'var(--hand-staff)'),
  tonic: CHOSEN,
  lower: CHOSEN,
  scale: sounds('var(--key-scale)'),
}

export const KEY_RING = 'var(--chosen-edge)'

export const inkOn = (fill: KeyFill, down: boolean): string =>
  down && KEY_PAINT[fill].down === PLAYED ? INK : KEY_PAINT[fill].ink
