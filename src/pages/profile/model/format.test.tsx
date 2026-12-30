import { renderHook } from 'vitest-browser-react'
import { beforeAll, expect, test } from 'vitest'
import { allLocalesReady } from '@/shared/i18n'
import { usePracticeTime } from './format'

beforeAll(() => allLocalesReady())

test.each([
  [0, '0 min'],
  [20, '<1 min'],
  [60, '1 min'],
  [3900, '1 h 5 min'],
])('%i seconds of practice read %s', async (seconds, said) => {
  const { result } = await renderHook(() => usePracticeTime())
  expect(result.current(seconds).replaceAll('\u00a0', ' ')).toBe(said)
})
