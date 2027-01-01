import { expect, it } from 'vitest'
import { pageGraphics } from '@piano/ui/score'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate } from '@piano/music/notation'
import { pageSetup } from './page-setup'

const BAR = 4 * TICKS_PER_BEAT

const score = notate({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: Array.from({ length: 12 }, (_, at) => ({
    startTick: at * BAR,
    beats: 4,
    ...(at === 6 ? { frameBreak: true } : {}),
  })),
  notes: Array.from({ length: 12 }, (_, at) => ({
    midi: midi(72),
    spelled: { letter: 'C', accidental: 0 },
    hand: 'rh',
    startTick: at * BAR,
    durationTicks: BAR,
  })),
  chords: [],
})

it('counts the bars of a system from the page break when the note spacing is set', async () => {
  const page = pageSetup({ noteSpacing: 1.5, barsPerSystem: 4 }, undefined)
  const pages = await pageGraphics(score, {
    page,
    staves: ['treble'],
    title: '',
    frameBreaks: true,
    systemBreaks: [],
    chordSymbols: false,
    fingers: false,
  })
  const systems = pages.flatMap((svg) =>
    [...new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('g.system')].map(
      (system) => system.querySelectorAll('g.measure').length,
    ),
  )
  expect(systems).toEqual([4, 2, 4, 2])
})
