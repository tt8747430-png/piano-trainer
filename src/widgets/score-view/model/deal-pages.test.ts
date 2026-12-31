import { expect, it } from 'vitest'
import { pageFormat } from '@/entities/piece'
import type { Score } from '@piano/music/notation'
import { pageRoom } from '@piano/ui/lib'
import { dealPages } from './deal-pages'

const page = pageFormat({ orientation: 'landscape' })
const GAP = 10
const score: Score = {
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  staves: ['treble'],
  measures: [],
}

const systemsPerPage = (count: number, height: number) =>
  dealPages({
    systems: Array.from({ length: count }, () => ({ score })),
    heightOf: () => height,
    title: 'Arabesque',
    header: undefined,
    page,
    gap: GAP,
    pages: undefined,
    styles: [],
    staff: 26,
  }).map(({ blocks }) => blocks.length)

it('gives the title its room on the first page only, and fills the others to the margin', () => {
  const four = (pageRoom(page).height - 3 * GAP) / 4
  expect(systemsPerPage(7, four)).toEqual([3, 4])
  expect(systemsPerPage(7, four + 1)).toEqual([3, 3, 1])
})

it('breaks a page before a later line, never before the first one', () => {
  const broken: Score = {
    ...score,
    measures: [
      {
        startTick: 0,
        ticks: 0,
        chords: [],
        time: { count: 4, unit: 4 },
        staves: { treble: [], bass: [] },
        frameBreak: true,
      },
    ],
  }
  const dealt = dealPages({
    systems: [{ score: broken }, { score }, { score: broken }],
    heightOf: () => 40,
    title: 'Arabesque',
    header: undefined,
    page,
    gap: GAP,
    pages: undefined,
    styles: [],
    staff: 26,
  })
  expect(dealt.map(({ blocks }) => blocks.length)).toEqual([2, 1])
})
