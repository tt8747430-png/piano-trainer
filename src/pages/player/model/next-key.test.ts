import { expect, it } from 'vitest'
import { note } from '@/shared/lib/music'
import { keyPlace, nextKey } from './next-key'

it.each([undefined, 'chromatic'] as const)(
  'counts the keys from the one the run began in',
  (order) => {
    const first = note('E', -1)
    const second = nextKey(first, false, order)
    expect(keyPlace(first, first, order)).toBe(1)
    expect(keyPlace(second, first, order)).toBe(2)
    expect(keyPlace(nextKey(second, false, order), first, order)).toBe(3)
  },
)
