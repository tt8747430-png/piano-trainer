import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { checkPlan } from './check-plan'
import { useTrainer } from './use-trainer'

const record = { answered: () => undefined, ran: () => undefined }

it('silences an answer when the next question comes', async () => {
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
})
