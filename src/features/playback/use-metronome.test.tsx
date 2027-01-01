import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput, type AudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { useMetronome } from './use-metronome'

const CLIMB = { on: true, from: 80, to: 120, step: 5, every: 1 } as const

const rendered = (audio: AudioOutput) =>
  renderHook(() => useMetronome(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <SettingsStoreProvider store={createSettingsStore()}>
        <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
          {children}
        </ServicesProvider>
      </SettingsStoreProvider>
    ),
  })

async function playing() {
  const audio = createWebAudioOutput()
  let clock = 0
  vi.spyOn(audio, 'now').mockImplementation(() => clock)
  vi.spyOn(audio, 'unlock').mockResolvedValue(undefined)
  const { result, act } = await rendered(audio)
  const playTo = async (bar: number) => {
    await expect
      .poll(
        () => {
          clock += 0.4
          return result.current.bar ?? 0
        },
        { timeout: 12_000, interval: 60 },
      )
      .toBeGreaterThanOrEqual(bar)
  }
  await act(() => result.current.setMeter('2/4'))
  await act(() => result.current.toggle())
  return { metronome: () => result.current, act, playTo }
}

it('starts the speed trainer at its start tempo when it is switched on while playing', async () => {
  const { metronome, act, playTo } = await playing()
  await playTo(4)
  await act(() => metronome().setSpeed(CLIMB))
  expect(metronome().tempoNow).toBe(80)
})

it('climbs on from a tempo set while the speed trainer plays, also once it has arrived', async () => {
  const { metronome, act, playTo } = await playing()
  await act(() => metronome().setSpeed({ ...CLIMB, to: 90 }))
  await playTo(6)
  expect(metronome().tempoNow).toBe(90)
  await act(() => metronome().setBpm(70))
  expect(metronome().tempoNow).toBe(70)
  await act(() => metronome().nudge(-1))
  expect(metronome().tempoNow).toBe(69)
})

it.each(['leaving the page', 'a second press'])(
  'never starts after %s while the sound is still unlocking',
  async (way) => {
    const audio = createWebAudioOutput()
    let unlocked = () => {}
    const unlocking = new Promise<void>((resolve) => {
      unlocked = resolve
    })
    vi.spyOn(audio, 'unlock').mockReturnValue(unlocking)
    const play = vi.spyOn(audio, 'play')
    const { result, act, unmount } = await rendered(audio)
    await act(() => result.current.toggle())
    if (way === 'a second press') await act(() => result.current.toggle())
    else await unmount()
    await act(async () => {
      unlocked()
      await unlocking
    })
    expect(play).not.toHaveBeenCalled()
  },
)
