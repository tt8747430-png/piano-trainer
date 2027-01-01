import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { midi, pitchClass } from '@piano/music'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { useVoicingDrill } from './use-voicing-drill'

const TRIAD = {
  id: 'voicing-1',
  name: 'Triad',
  keys: [60, 64, 67].map(midi),
  root: pitchClass(0),
  tags: [],
}
const SERVICES = { audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }

const drilled = () =>
  renderHook(() => useVoicingDrill(TRIAD, 'fifths'), {
    wrapper: ({ children }) => <ServicesProvider services={SERVICES}>{children}</ServicesProvider>,
  })

it('counts the time from the first key, a skipped one too', async () => {
  const now = vi.spyOn(Date, 'now').mockReturnValue(1_000_000)
  const { result, act } = await drilled()
  await act(() => result.current.skip())
  now.mockReturnValue(1_030_000)
  for (let left = 11; left > 0; left -= 1) await act(() => result.current.skip())
  expect(result.current).toMatchObject({ done: true, seconds: 30 })
  now.mockRestore()
})

it('goes on from a right chord when Skip is pressed, without counting it missed', async () => {
  const { result, act } = await drilled()
  await act(() => TRIAD.keys.forEach((key) => result.current.play(key)))
  await act(() => result.current.skip())
  expect(result.current).toMatchObject({ at: 1, firstTry: 1 })
})
