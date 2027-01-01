import { expect, it } from 'vitest'
import type { Score } from '@piano/music/notation'
import {
  asDocument,
  BAR,
  crotchets,
  leftHand,
  music,
  note,
  onScreen,
  printed,
} from './testing/sample-score'

const overBar = (bar: number) =>
  music(2, [...crotchets(2), ...leftHand(2)], { ossia: [note(bar * 4, 4, {}, 2)] })

const namesIn = (host: Element) =>
  [...host.querySelectorAll('g.note[id^="n-"]')].map((head) => {
    const staff = head.closest('g.staff')
    return [head.id.split('-')[1], staff?.classList.contains(`of-${head.id.split('-')[1]}`)]
  })

it.each([0, 1])('keeps both hands on their own staves with an ossia over bar %i', async (bar) => {
  const plain = await onScreen(music(2, [...crotchets(2), ...leftHand(2)]))
  const { host, layout } = await onScreen(overBar(bar))
  const { treble, bass } = layout.staves
  expect(Object.keys(layout.staves)).toEqual(['treble', 'bass'])
  expect(bass?.top).toBeGreaterThan(treble?.bottom ?? Infinity)
  expect(layout.staffTop).toBe(treble?.top)
  expect(layout.staffBottom).toBe(bass?.bottom)
  expect(namesIn(host)).toHaveLength(10)
  expect(namesIn(host).every(([, own]) => own)).toBe(true)
  expect(layout.signs?.map(({ kind, staff }) => [kind, staff])).toEqual(
    plain.layout.signs?.map(({ kind, staff }) => [kind, staff]),
  )
})

it('places a bar with an ossia when only the right hand is drawn', async () => {
  const { layout } = await onScreen(overBar(0), { staves: ['treble'] })
  expect(Object.keys(layout.staves)).toEqual(['treble'])
  expect(layout.staffTop).toBe(layout.staves.treble?.top)
  expect(layout.measures.every(({ width }) => width > 50)).toBe(true)
})

const trio = (): Score => {
  const score = music(
    8,
    [0, 1, 2].flatMap((staff) =>
      Array.from({ length: 8 }, (_, bar) => note(bar * 4, 4, { hand: 'staff', staff })).filter(
        ({ startTick }) => staff > 0 || startTick < 4 * BAR,
      ),
    ),
    { staves: [{ clef: 'treble' }, { clef: 'treble' }, { clef: 'treble' }], piano: false },
  )
  return {
    ...score,
    measures: score.measures.map((measure, bar) => ({
      ...measure,
      ...(bar === 1
        ? { labels: [{ staff: 'staff0', tick: BAR, text: 'Flute', kind: 'instrument' }] as const }
        : {}),
      ...(bar >= 4
        ? { absent: ['staff0'] as const, staves: { ...measure.staves, staff0: [] } }
        : {}),
    })),
  }
}

it('names the staves of a system by the instruments on it after a change on a staff that has left', async () => {
  const pages = await printed(trio(), {
    systemBreaks: [4],
    labels: {
      staff0: { text: 'Oboe', short: 'Ob.' },
      staff1: { text: 'Viola', short: 'Vla.' },
      staff2: { text: 'Cello', short: 'Vc.' },
    },
  })
  const names = pages.flatMap((page) =>
    [...asDocument(page).querySelectorAll('g.system')].map((system) =>
      [...system.querySelectorAll('g.label text, g.labelAbbr text')].map((text) =>
        text.textContent.trim(),
      ),
    ),
  )
  expect(names).toEqual([
    ['Oboe', 'Viola', 'Cello'],
    ['Vla.', 'Vc.'],
  ])
})
