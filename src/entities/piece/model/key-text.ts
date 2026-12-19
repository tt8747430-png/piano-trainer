import {
  CHURCH_MODES,
  isWrittenKey,
  LETTERS,
  OPEN_KEY_TEXT,
  parseKey,
  type ChurchMode,
  type Key,
  type Letter,
} from '@/shared/lib/music'

type Tonic = `${Letter}${'' | '#' | 'b'}`
export type KeyText = `${Tonic}${'' | 'm'}` | `${Tonic} ${ChurchMode}` | 'open'

const EVERY_KEY_TEXT: readonly KeyText[] = [
  'open',
  ...LETTERS.flatMap((letter) =>
    (['', '#', 'b'] as const).flatMap((sign) => [
      ...(['', 'm'] as const).map((mode): KeyText => `${letter}${sign}${mode}`),
      ...CHURCH_MODES.map((mode): KeyText => `${letter}${sign} ${mode}`),
    ]),
  ),
]

function isWrittenText(text: string): boolean {
  const key = parseKey(text)
  return key !== null && isWrittenKey(key)
}

export const KEY_TEXTS: readonly KeyText[] = EVERY_KEY_TEXT.filter(
  (text) => text === OPEN_KEY_TEXT || isWrittenText(text),
)

export const isKeyText = (value: unknown): value is KeyText =>
  KEY_TEXTS.some((text) => text === value)

const KEY_ACCIDENTALS = { [-1]: 'b', 0: '', 1: '#' } as const

export function keyText(key: Key): KeyText {
  if (key.open) return OPEN_KEY_TEXT
  const { letter, accidental } = key.tonic
  if (accidental !== -1 && accidental !== 0 && accidental !== 1) {
    throw new RangeError(`No key is written on ${letter} with ${accidental} accidentals`)
  }
  const tonic: Tonic = `${letter}${KEY_ACCIDENTALS[accidental]}`
  return key.mode ? `${tonic} ${key.mode}` : `${tonic}${key.minor ? 'm' : ''}`
}
