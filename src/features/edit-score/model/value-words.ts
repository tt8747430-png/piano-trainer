import type { Duration } from '@/shared/lib/notation'

export const VALUE_WORDS = {
  0.5: 'breve',
  1: 'whole',
  2: 'half',
  4: 'quarter',
  8: 'eighth',
  16: 'sixteenth',
  32: 'thirtySecond',
  64: 'sixtyFourth',
  128: 'hundredTwentyEighth',
} as const satisfies Readonly<Record<Duration['value'], string>>

export const VALUE_GLYPHS = {
  0.5: '𝅜',
  1: '𝅝',
  2: '𝅗𝅥',
  4: '𝅘𝅥',
  8: '𝅘𝅥𝅮',
  16: '𝅘𝅥𝅯',
  32: '𝅘𝅥𝅰',
  64: '𝅘𝅥𝅱',
  128: '𝅘𝅥𝅲',
} as const satisfies Readonly<Record<Duration['value'], string>>
