import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate, scoreToMei } from '@piano/music/notation'
import { drawFingerings } from './svg-fingers'
import { engrave } from './engine'

it('writes a late substitution where it happens, level with the first finger and joined to it', async () => {
  const [drawn = ''] = await engrave(
    scoreToMei(
      notate({
        key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
        meter: '4/4',
        bars: [
          { startTick: 0, beats: 4 },
          { startTick: 4 * TICKS_PER_BEAT, beats: 4 },
        ],
        notes: [
          {
            midi: midi(81),
            spelled: { letter: 'A', accidental: 0 },
            startTick: 0,
            durationTicks: 5 * TICKS_PER_BEAT,
            hand: 'rh',
            finger: 5,
            marks: { fingerTo: 4, fingerToAfter: 4 * TICKS_PER_BEAT },
          },
        ],
        chords: [],
      }),
      { fingers: true },
    ),
    { scale: 1 },
  )
  const host = document.createElement('div')
  host.innerHTML = drawn
  const svg = host.querySelector('svg')
  if (!svg) throw new Error('No drawing')
  drawFingerings(svg)
  const [first, later] = svg.querySelectorAll('g.fing')
  expect([first, later].map((each) => each?.textContent.trim())).toEqual(['5', '4'])
  expect(later?.querySelector('text')?.getAttribute('y')).toBe(
    first?.querySelector('text')?.getAttribute('y'),
  )
  expect(later?.querySelector('path')).not.toBeNull()
})
