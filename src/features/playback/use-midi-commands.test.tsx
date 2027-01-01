import { act, type ReactNode } from 'react'
import { expect, it, vi } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { ServicesProvider } from '@/shared/lib/services'
import { setMidi } from './set-midi'
import { useMidiCommands, useMidiLearn } from './use-midi-commands'

const PEDAL = 66

it('gives a pedal being learned to the setting, never to the song behind it', async () => {
  const keyboard = pretendKeyboard()
  const settings = createSettingsStore()
  setMidi(settings, {
    commands: { play: PEDAL, next: null, previous: null, loop: null, hearBar: null, undo: null },
  })
  const play = vi.fn()
  const learned = vi.fn()
  const services = {
    audio: createWebAudioOutput(),
    midi: keyboard.port,
    arranger: createWebArranger(),
  }
  const { result } = await renderHook(
    () => {
      useMidiCommands({ play })
      return useMidiLearn(learned)
    },
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ServicesProvider services={services}>
          <SettingsStoreProvider store={settings}>{children}</SettingsStoreProvider>
        </ServicesProvider>
      ),
    },
  )
  await act(async () => result.current.setLearning('next'))
  await act(async () => keyboard.step(PEDAL))
  expect(learned).toHaveBeenCalledWith('next', PEDAL)
  expect(play).not.toHaveBeenCalled()
  await act(async () => keyboard.step(PEDAL))
  expect(play).toHaveBeenCalledOnce()
})
