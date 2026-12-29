import { afterEach, expect, it } from 'vitest'
import { C_MAJOR, midi, TICKS_PER_BEAT } from '@piano/music'
import { notate, type Score } from '@piano/music/notation'
import { elementIn } from '../../lib/elements'
import { openingPicture, type OpeningShown } from './opening-picture'

const STEPS = [
  { midi: midi(72), letter: 'C' },
  { midi: midi(74), letter: 'D' },
  { midi: midi(76), letter: 'E' },
  { midi: midi(77), letter: 'F' },
] as const

type Played = readonly [step: number, beat: number, beats: number]

const written = (notes: readonly Played[], slurTo?: number): Score =>
  notate({
    key: C_MAJOR,
    meter: '4/4',
    bars: [0, 1].map((bar) => ({ startTick: bar * 4 * TICKS_PER_BEAT, beats: 4 })),
    notes: notes.map(([step, beat, beats]) => {
      const { midi: key, letter } = STEPS[step % STEPS.length] ?? STEPS[0]
      return {
        midi: key,
        spelled: { letter, accidental: 0 },
        hand: 'rh',
        startTick: beat * TICKS_PER_BEAT,
        durationTicks: beats * TICKS_PER_BEAT,
      }
    }),
    chords: [],
    ...(slurTo === undefined
      ? {}
      : { spans: [{ kind: 'slur', hand: 'rh', from: 0, to: slurTo * TICKS_PER_BEAT }] }),
  })

const run = (count: number, beats: number, from = 0): Played[] =>
  Array.from({ length: count }, (_, at) => [at, from + at * beats, beats])

const CROTCHETS = run(8, 1)

afterEach(() => document.body.replaceChildren())

async function drawn(score: Score, shown: OpeningShown, aspect = 1) {
  const host = document.createElement('div')
  host.innerHTML = await openingPicture(score, shown, aspect)
  document.body.append(host)
  const svg = elementIn(host, 'svg', SVGSVGElement)
  if (!svg) throw new Error('no picture')
  svg.style.width = '400px'
  return svg
}

const PARTS = 'g.notehead use, g.stem path, g.flag use, g.accid use, g.rest use, g.beam > polygon'

const outside = (svg: SVGSVGElement) => {
  const view = svg.getBoundingClientRect()
  return [...svg.querySelectorAll(PARTS)].filter((part) => {
    const box = part.getBoundingClientRect()
    return (
      box.left < view.left ||
      box.right > view.right ||
      box.top < view.top ||
      box.bottom > view.bottom
    )
  })
}

it.each([
  ['crotchets under a slur', written(CROTCHETS, 7)],
  ['semiquavers', written(run(16, 1 / 4))],
  ['quavers', written(run(16, 1 / 2))],
  ['a crotchet before beamed quavers', written([[0, 0, 1], ...run(6, 1 / 2, 1)])],
])('a small picture of %s holds whole notes and no slur', async (_, score) => {
  const svg = await drawn(score, 'notes')
  expect(svg.querySelectorAll('g.note').length).toBeGreaterThan(1)
  expect(svg.querySelectorAll('g.slur, g.tie')).toHaveLength(0)
  expect(outside(svg)).toEqual([])
})

it('a wide picture leaves out a slur that goes on past its last note', async () => {
  const wide = await drawn(written(CROTCHETS, 7), 'bars', 3)
  expect(wide.querySelectorAll('g.note').length).toBeLessThan(8)
  expect(wide.querySelectorAll('g.slur')).toHaveLength(0)
  expect(outside(wide)).toEqual([])
})

it('a wide picture keeps a slur whose notes are all shown', async () => {
  const wide = await drawn(written(CROTCHETS, 1), 'bars', 5)
  expect(wide.querySelectorAll('g.slur')).toHaveLength(1)
})

it('a small picture of music with no notes shows its staff as large as any other', async () => {
  const empty = await drawn(written([]), 'notes')
  const played = await drawn(written(CROTCHETS), 'notes')
  expect(empty.viewBox.baseVal.width).toBeLessThanOrEqual(played.viewBox.baseVal.width)
})
