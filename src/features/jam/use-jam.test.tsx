import type { ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebArranger } from '@/shared/api/midi'
import { createWebAudioOutput } from '@/shared/api/audio'
import { ServicesProvider } from '@/shared/lib/services'
import { useJam } from './use-jam'

const SETUP = {
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  families: ['triads'],
  own: false,
  length: 8,
  tempo: 120,
} as const

it('starts afresh once stopped: no bar of the broken-off run stays', async () => {
  const audio = createWebAudioOutput()
  const now = vi.spyOn(audio, 'now').mockReturnValue(0)
  const { result, act } = await renderHook(() => useJam(SETUP, () => {}), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <SettingsStoreProvider store={createSettingsStore()}>
        <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
          {children}
        </ServicesProvider>
      </SettingsStoreProvider>
    ),
  })
  await act(() => result.current.start())
  now.mockReturnValue(5)
  await expect.poll(() => result.current.bars.length).toBeGreaterThan(0)
  await act(() => result.current.stop())
  expect(result.current.phase).toBe('ready')
  expect(result.current.bars).toEqual([])
  expect(result.current.prompts).toEqual([])
})
