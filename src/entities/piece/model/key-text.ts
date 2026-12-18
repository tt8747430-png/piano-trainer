import { isWrittenKey, LETTERS, OPEN_KEY_TEXT, parseKey, type Letter } from '@/shared/lib/music'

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
