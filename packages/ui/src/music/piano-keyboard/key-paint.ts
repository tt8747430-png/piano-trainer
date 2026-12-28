import type { KeyFill } from './key-look'

interface KeyPaint {
  readonly rest: string
  readonly down: string
  readonly ink: string
}

const INK = 'var(--ink)'

const steady = (paint: string, ink = INK): KeyPaint => ({ rest: paint, down: paint, ink })

const PLAYED = 'var(--key-played)'

export const KEY_PAINT: Readonly<Record<KeyFill, KeyPaint>> = {
  white: { rest: 'var(--key-white)', down: PLAYED, ink: INK },
  black: { rest: INK, down: PLAYED, ink: 'var(--paper)' },
  selected: steady(PLAYED),
  played: steady(PLAYED),
  wrong: steady('var(--destructive)', 'var(--destructive-foreground)'),
  root: steady('var(--role-root)'),
  '3rd': steady('var(--role-3rd)'),
  '5th': steady('var(--role-5th)'),
  '7th': steady('var(--role-7th)'),
  '9th': steady('var(--role-9th)'),
  '11th': steady('var(--role-11th)'),
  '13th': steady('var(--role-13th)'),
  rh: { rest: 'var(--hand-rh-wash)', down: 'var(--hand-rh)', ink: INK },
  lh: { rest: 'var(--hand-lh-wash)', down: 'var(--hand-lh)', ink: INK },
  staff: { rest: 'var(--hand-staff-wash)', down: 'var(--hand-staff)', ink: INK },
  tonic: steady('var(--key-tonic)'),
  scale: steady('var(--key-scale)'),
}

export const KEY_RING = 'var(--chosen-edge)'

export const inkOn = (fill: KeyFill, down: boolean): string =>
  down && fill === 'black' ? INK : KEY_PAINT[fill].ink
