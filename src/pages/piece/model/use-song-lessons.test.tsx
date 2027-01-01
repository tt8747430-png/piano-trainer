import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import type { ChartPiece } from '@/entities/piece'
import { allLocalesReady } from '@/shared/i18n'
import { useSongLessons } from './use-song-lessons'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'repeated',
  kind: 'song',
  title: 'Repeated',
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} |: C F :|', '{chorus} G Am'],
}

it('gives a section after a repeat the bars it has on the page', async () => {
  const { result } = await renderHook(() => useSongLessons(SONG))
  expect(result.current.sections.map((section) => section?.bars)).toEqual([
    { first: 0, last: 1 },
    { first: 2, last: 3 },
  ])
})
