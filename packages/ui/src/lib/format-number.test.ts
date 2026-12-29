import { expect, it } from 'vitest'
import { formatMegabytes } from './format-number'

it.each([
  ['ru', 100_000, '0,1\u00a0МБ'],
  ['en', 8_800_000, '8.8\u00a0MB'],
  ['en', 0, '0\u00a0MB'],
  ['en', 900, '0.1\u00a0MB'],
] as const)('keeps a size and its unit together: %s, %i bytes', (locale, bytes, said) => {
  expect(formatMegabytes(locale, bytes)).toBe(said)
})
