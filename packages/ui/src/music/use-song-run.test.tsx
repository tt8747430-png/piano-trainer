import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { useSongRun } from './use-song-run'

it('says how many taps of a rhythm came early or late, and calls no such bar missed', async () => {
  await allLocalesReady()
  const { result } = await renderHook(() => useSongRun())
  const { figures, legend } = result.current({
    run: {
      title: 'Five-finger position',
      tempo: 80,
      accuracy: 25,
      steps: ['slip', 'clean'],
      unplayed: [],
      chords: [],
      rhythm: { notes: 17, hit: 6, missed: 5, extra: 7, offsetMs: 15 },
    },
    best: null,
    attempt: 1,
    onMistakes: () => undefined,
    onRetry: () => undefined,
    bars: { pickup: false, onLoop: () => undefined },
  })
  expect(figures.map((each) => each.sub)).toEqual(['6 of 24', 'Extra: 7', 'Early or late: 6'])
  expect(legend?.map((each) => each.word)).toEqual(['Correct', 'Missed, early or late'])
})
