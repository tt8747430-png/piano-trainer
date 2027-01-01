import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { midi, note } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import { checkPlan } from './check-plan'
import type { Question } from './round-machine'
import type { RunState } from './run'
import { useTrainer } from './use-trainer'

const record = {
  answered: () => undefined,
  ran: vi.fn<(key: string, run: { whole: boolean }) => void>(),
}

it('silences an answer when the next question comes, and when the run ends', async () => {
  const audio = createWebAudioOutput()
  const stop = vi.spyOn(audio, 'stop')
  const plan = checkPlan('chords:tri', () => [])
  if (!plan) throw new Error('triads have a check')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
      <SettingsStoreProvider store={createSettingsStore()}>{children}</SettingsStoreProvider>
    </ServicesProvider>
  )
  const { result, act } = await renderHook(
    () => useTrainer(plan.asks, { record, rounds: plan.length }),
    { wrapper },
  )
  await act(() => result.current.reveal())
  const { question } = result.current.round
  stop.mockClear()
  await act(() => result.current.next())
  expect(result.current.round.question).not.toBe(question)
  expect(stop).toHaveBeenCalledOnce()
  stop.mockClear()
  await act(() => result.current.stop())
  expect(stop).toHaveBeenCalledOnce()
})

it('says a review is not a whole run', async () => {
  const plan = checkPlan('chords:tri', () => [])
  if (!plan) throw new Error('triads have a check')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>{children}</SettingsStoreProvider>
    </ServicesProvider>
  )
  const { result, act } = await renderHook(
    () => useTrainer(plan.asks, { record, rounds: 1, runKey: 'chords:1' }),
    { wrapper },
  )
  const answerAll = async () => {
    await act(() => result.current.reveal())
    await act(() => result.current.next())
  }
  await answerAll()
  await act(() => result.current.review())
  await answerAll()
  expect(record.ran.mock.calls.map(([, run]) => run.whole)).toEqual([true, false])
})

const EAR: Question = {
  mode: 'name-scale',
  root: note('C'),
  keys: [60, 62, 64, 65, 67, 69, 71, 72].map(midi),
  kind: 'major',
  options: ['major', 'natural'],
}

const plan = checkPlan('chords:tri', () => [])

async function earRun(options: { ended?: RunState } = {}) {
  const audio = createWebAudioOutput()
  const sounded = vi.spyOn(audio, 'play')
  const wrapper = ({ children }: { children: ReactNode }) => (
    <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
      <SettingsStoreProvider store={createSettingsStore()}>{children}</SettingsStoreProvider>
    </ServicesProvider>
  )
  if (!plan) throw new Error('triads have a check')
  const hook = await renderHook(
    () => useTrainer(plan.asks, { record, rounds: 1, questions: [EAR], ...options }),
    { wrapper },
  )
  return { ...hook, sounded }
}

it('sounds the question again when the only one missed is reviewed', async () => {
  const { result, act, sounded } = await earRun()
  await act(() => result.current.reveal())
  await act(() => result.current.next())
  sounded.mockClear()
  await act(() => result.current.review())
  await expect.poll(() => sounded.mock.calls.length).toBeGreaterThan(0)
})

it('opens on the results of a run already ended, in silence', async () => {
  const first = await earRun()
  await first.act(() => first.result.current.reveal())
  const { result, sounded } = await earRun({ ended: first.result.current.run })
  expect(result.current.summary?.missed).toEqual([EAR])
  expect(sounded).not.toHaveBeenCalled()
})
