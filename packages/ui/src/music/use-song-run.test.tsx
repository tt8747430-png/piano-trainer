import { expect, it } from 'vitest'
import { render, renderHook } from 'vitest-browser-react'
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
    bars: { marks: [], pickup: false, onLoop: () => undefined },
  })
  expect(figures.map((each) => each.sub)).toEqual(['6 of 24', 'Extra: 7', 'Mistimed: 6'])
  expect(legend?.map((each) => each.word)).toEqual(['Correct', 'Missed, early or late'])
})

it('offers the next key first after a clean run, and says the tempo a slip lowered it to', async () => {
  await allLocalesReady()
  const { result } = await renderHook(() => useSongRun())
  const buttons = async (accuracy: number, tempoNow: number) => {
    const { actions } = result.current({
      run: {
        title: 'Five-finger position',
        tempo: 80,
        accuracy,
        steps: accuracy === 100 ? ['clean'] : ['slip'],
        chords: [],
      },
      best: null,
      attempt: 1,
      tempoNow,
      onMistakes: () => undefined,
      onRetry: () => undefined,
      onNext: { label: 'Next key', go: () => undefined },
    })
    const screen = await render(<div>{actions}</div>)
    const said = screen
      .getByRole('button')
      .elements()
      .map((each) => each.textContent)
    await screen.unmount()
    return said
  }
  expect(await buttons(100, 80)).toEqual(['Next key', 'Retry at 88 BPM'])
  expect(await buttons(90, 60)).toEqual(['Practise mistakes', 'Retry at 60 BPM', 'Next key'])
})

it.each([
  [72, 'Retry at 80 BPM'],
  [96, 'Retry at 100 BPM'],
  [100, 'Retry'],
  [110, 'Retry at 118 BPM'],
])('climbs from %i BPM no further than the score’s own tempo of 100', async (tempo, said) => {
  await allLocalesReady()
  const { result } = await renderHook(() => useSongRun())
  const { actions } = result.current({
    run: { title: 'Minuet', tempo, accuracy: 100, steps: ['clean'], chords: [] },
    best: null,
    attempt: 1,
    ownTempo: 100,
    onRetry: () => undefined,
  })
  const screen = await render(<div>{actions}</div>)
  expect(screen.getByRole('button').element().textContent).toBe(said)
})
