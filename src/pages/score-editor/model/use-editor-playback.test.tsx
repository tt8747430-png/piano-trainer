import type { ReactNode } from 'react'
import { beforeEach, expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createPiecesStore, PiecesStoreProvider, readDraft } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createEditorStore } from '@/features/edit-score'
import { createWebAudioOutput, type AudioOutput, type PlayHandle } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { useEditorPlayback } from './use-editor-playback'

const PASS_SECONDS = 4

function pretendAudio() {
  const listeners = new Set<() => void>()
  const playing = new Set<PlayHandle>()
  const clock = { now: 0 }
  const heard = { passes: 0 }
  const tell = () => {
    for (const listener of [...listeners]) listener()
  }
  const audio: AudioOutput = {
    ...createWebAudioOutput(),
    unlock: async () => undefined,
    soundsReady: async () => undefined,
    need: async () => undefined,
    now: () => clock.now,
    play: () => {
      const handle = { from: clock.now, until: clock.now + PASS_SECONDS }
      playing.add(handle)
      heard.passes++
      tell()
      return handle
    },
    stop: () => {
      playing.clear()
      tell()
    },
    isPlaying: (play) => playing.has(play),
    onSounding: (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
  const passEnds = () => {
    clock.now += PASS_SECONDS
    playing.clear()
    tell()
  }
  return { audio, clock, heard, passEnds }
}

let sound: ReturnType<typeof pretendAudio>
beforeEach(() => {
  sound = pretendAudio()
})

async function looping() {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'C5/1 | F5/1', lh: 'C3/1 | F3/1' },
    }),
    () => undefined,
  )
  const services = { audio: sound.audio, midi: null, arranger: createWebArranger() }
  const settings = createSettingsStore()
  const pieces = createPiecesStore()
  const editor = await renderHook(() => useEditorPlayback(store, 'song', {}), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>
        <SettingsStoreProvider store={settings}>
          <PiecesStoreProvider store={pieces}>{children}</PiecesStoreProvider>
        </SettingsStoreProvider>
      </ServicesProvider>
    ),
  })
  await editor.act(() => editor.result.current.transport.toggleLoop())
  await editor.act(() => editor.result.current.togglePlay())
  sound.clock.now = 1
  return editor
}

it('plays the loop again when its pass ends', async () => {
  const editor = await looping()
  await editor.act(sound.passEnds)
  expect(sound.heard.passes).toBe(2)
  expect(editor.result.current.playing).toBe(true)
})

it('leaves the loop stopped when something else stops the sound', async () => {
  const editor = await looping()
  await editor.act(() => sound.audio.stop())
  expect(sound.heard.passes).toBe(1)
  expect(editor.result.current.playing).toBe(false)
})

it('keeps looping after the music is replayed from its start', async () => {
  const editor = await looping()
  await editor.act(() => editor.result.current.replay())
  expect(sound.heard.passes).toBe(2)
  await editor.act(sound.passEnds)
  expect(sound.heard.passes).toBe(3)
})

it('stays silent once the editor is left, a loop that just ended included', async () => {
  const editor = await looping()
  sound.clock.now += PASS_SECONDS
  await editor.unmount()
  await Promise.resolve()
  expect(sound.heard.passes).toBe(1)
})
