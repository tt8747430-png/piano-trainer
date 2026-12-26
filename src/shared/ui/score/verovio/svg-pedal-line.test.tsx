import { expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { notate, scoreToMei } from '@/shared/lib/notation'
import { alignPedalMarks } from './svg-pedal-line'
import { engrave } from './engine'

const pedalled = notate({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes: [],
  chords: [],
  pedal: [
    { tick: 0, kind: 'down' },
    { tick: TICKS_PER_BEAT / 2, kind: 'change' },
    { tick: 3 * TICKS_PER_BEAT, kind: 'up' },
  ],
})

it('lays the pedal marks of a line on one level, none over another', async () => {
  const [drawn = ''] = await engrave(scoreToMei(pedalled), { scale: 1 })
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
  alignPedalMarks(svg)
  expect(levels().size).toBe(1)
})
