import { expect, it } from 'vitest'
import { midi } from '@piano/music'
import type { Damper } from '@/shared/lib/schedule'
import { createLiveVoice } from './live-voice'

it('lets go of a key and a pedal held by two keyboards at once', () => {
  const silenced: number[] = []
  const dampers: Damper[] = []
  const voice = createLiveVoice({
    strike: () => undefined,
    silence: (key) => silenced.push(key),
    changed: (damper) => dampers.push(damper),
  })
  for (let keyboard = 0; keyboard < 2; keyboard++) {
    voice.pedal('sustain', true)
    voice.press(midi(60), 0.5)
  }
  silenced.length = 0
  voice.letGo()
  expect(silenced).toEqual([60])
  expect(dampers.at(-1)?.pedals.sustain).toBe(false)
  expect(dampers.at(-1)?.sounding.size).toBe(0)
})
