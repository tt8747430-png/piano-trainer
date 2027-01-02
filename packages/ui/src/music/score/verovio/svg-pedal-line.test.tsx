import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type PedalEvent } from '@piano/music'
import { notate, scoreToMei } from '@piano/music/notation'
import { drawPedalMarks } from './svg-pedal-line'
import { engrave } from './engine'
import { boxOf } from './svg-marks'
import { crotchets, music, note, onScreen } from './testing/sample-score'

const scoreWithPedal = (pedal: readonly PedalEvent[]) =>
  notate({
    key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    notes: [0, 1, 2, 3].map((beat) => ({
      midi: midi(60),
      spelled: { letter: 'C' as const, accidental: 0 as const },
      startTick: beat * TICKS_PER_BEAT,
      durationTicks: TICKS_PER_BEAT,
      hand: 'rh' as const,
    })),
    chords: [],
    pedal,
  })

it('lays the pedal marks of a line on one level, none over another', async () => {
  const [drawn = ''] = await engrave(
    scoreToMei(
      scoreWithPedal([
        { tick: 0, kind: 'down' },
        { tick: TICKS_PER_BEAT / 2, kind: 'change' },
        { tick: 3 * TICKS_PER_BEAT, kind: 'up' },
      ]),
    ),
    { scale: 1 },
  )
  const host = document.createElement('div')
  host.innerHTML = drawn
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  const levels = () =>
    new Set(
      [...svg.querySelectorAll('g.pedal use')].map(
        (use) => /, ?(\d+)\)/.exec(use.getAttribute('transform') ?? '')?.[1],
      ),
    )
  expect(svg.querySelectorAll('g.pedal')).toHaveLength(3)
  expect(levels().size).toBeGreaterThan(1)
  drawPedalMarks(svg)
  expect(levels().size).toBe(1)
})

it('draws one line with a notch at each change and a hook at the lift', async () => {
  const [drawn = ''] = await engrave(
    scoreToMei(
      scoreWithPedal([
        { tick: 0, kind: 'down' },
        { tick: 2 * TICKS_PER_BEAT, kind: 'change' },
        { tick: 3 * TICKS_PER_BEAT, kind: 'up' },
      ]),
    ),
    { scale: 1 },
  )
  const host = document.createElement('div')
  host.innerHTML = drawn
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  drawPedalMarks(svg, 'line')
  const marks = [...svg.querySelectorAll('g.pedal')]
  expect(marks.map((mark) => mark.querySelectorAll('use').length)).toEqual([1, 0, 0])
  const corners = (mark: Element | undefined) =>
    [...(mark?.querySelectorAll('path') ?? [])].map(
      (path) => path.getAttribute('d')?.match(/[ML]/g)?.length,
    )
  expect(marks.map(corners)).toEqual([[2], [3, 2], [3]])
})

it('gives each pedal its own row: sustain, sostenuto, then una corda', async () => {
  const [drawn = ''] = await engrave(
    scoreToMei(
      scoreWithPedal([
        { tick: 0, kind: 'down' },
        { tick: 0, pedal: 'sostenuto', kind: 'down' },
        { tick: 0, pedal: 'una-corda', kind: 'down' },
        { tick: 3 * TICKS_PER_BEAT, kind: 'up' },
        { tick: 3 * TICKS_PER_BEAT, pedal: 'sostenuto', kind: 'up' },
        { tick: 3 * TICKS_PER_BEAT, pedal: 'una-corda', kind: 'up' },
      ]),
    ),
    { scale: 1 },
  )
  const host = document.createElement('div')
  host.innerHTML = drawn
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  drawPedalMarks(svg)
  const row = (pedal: string) =>
    [...svg.querySelectorAll(`g.pedal.${pedal} use, g.pedal.${pedal} text`)].map((sign) =>
      Number(
        sign.getAttribute('y') ?? /, ?(-?[\d.]+)\)/.exec(sign.getAttribute('transform') ?? '')?.[1],
      ),
    )
  const rows = ['sustain', 'sostenuto', 'una-corda'].map(row)
  expect(rows.map((each) => new Set(each).size)).toEqual([1, 1, 1])
  expect(rows.map((each) => each[0] ?? 0)).toEqual(
    rows.map((each) => each[0] ?? 0).toSorted((a, b) => a - b),
  )
  expect(new Set(rows.map((each) => each[0])).size).toBe(3)
  const words = svg.querySelector('g.pedal.una-corda')
  expect(words && boxOf(words, 180)).not.toBeNull()
  expect(
    [...svg.querySelectorAll('g.pedal.una-corda text')].map((word) => word.textContent),
  ).toEqual(['una corda', 'tre corde'])
})

it.each([0, 6])(
  'keeps the depth of a pedal beside its sign, moved %i down by hand',
  async (down) => {
    const sung = (beat: number, beats: number, key: number) =>
      note(beat, beats, { midi: midi(key), hand: 'lh', spelled: { letter: 'C', accidental: 0 } })
    const { host } = await onScreen(
      music(2, [...crotchets(2), sung(0, 4, 48), sung(4, 4, 24)], {
        pedal: [
          {
            tick: 0,
            kind: 'down',
            level: 0.5,
            ...(down ? { offset: { x: 0, y: -down } } : {}),
          },
          { tick: 3 * TICKS_PER_BEAT, kind: 'up' },
          { tick: 4 * TICKS_PER_BEAT, kind: 'down' },
        ],
      }),
    )
    const signAt = host.querySelector('#ped-pedal-0 use')?.getAttribute('transform') ?? ''
    const depth = host.querySelector('#depth-ped-pedal-0 text')
    expect(depth?.textContent.trim()).toBe('½')
    expect(depth?.getAttribute('y')).toBe(/, ?(\d+)\)/.exec(signAt)?.[1])
  },
)
