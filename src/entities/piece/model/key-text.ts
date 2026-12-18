import {
  isWrittenKey,
  LETTERS,
  OPEN_KEY_TEXT,
  parseKey,
  type Key,
  type Letter,
} from '@/shared/lib/music'

export type KeyText = `${Letter}${'' | '#' | 'b'}${'' | 'm'}` | 'open'

export const KEY_TEXTS: readonly KeyText[] = [
  'open',
  ...LETTERS.flatMap((letter) =>
    (['', '#', 'b'] as const).flatMap((sign) =>
      (['', 'm'] as const).map((mode): KeyText => `${letter}${sign}${mode}`),
    ),
  ),
]

const KEY_TEXT = /^[A-G][#b]?m?$/
export const isKeyText = (value: unknown): value is KeyText => {
  if (value === OPEN_KEY_TEXT) return true
  if (typeof value !== 'string' || !KEY_TEXT.test(value)) return false
  const key = parseKey(value)
  return key !== null && isWrittenKey(key)
}

const KEY_ACCIDENTALS = { [-1]: 'b', 0: '', 1: '#' } as const

export function keyText(key: Key): KeyText {
  if (key.open) return OPEN_KEY_TEXT
  const { letter, accidental } = key.tonic
  if (accidental !== -1 && accidental !== 0 && accidental !== 1) {
    throw new RangeError(`No key is written on ${letter} with ${accidental} accidentals`)
  }
  return `${letter}${KEY_ACCIDENTALS[accidental]}${key.minor ? 'm' : ''}`
}
