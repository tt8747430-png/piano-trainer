import { afterEach, expect, it, vi } from 'vitest'
import { midi } from '@piano/music'
import type { Sound } from '@/shared/lib/schedule'
import { createSampleLoader } from './sample-loader'
import { createWebAudioOutput } from './web-audio'

const MANIFEST = {
  instrument: 'piano',
  set: 'test',
  licence: 'CC0-1.0',
  layers: [{ name: 'mp', upTo: 1 }],
  samples: [60, 72].map((key) => ({
    file: `${key}.m4a`,
    layer: 'mp',
    midi: key,
    bytes: 1,
    tune: 0,
  })),
}

const opened: AudioContext[] = []

afterEach(() => Promise.all(opened.splice(0).map((context) => context.close())))

const pianoWithRoomForOneNote = () =>
  createWebAudioOutput({
    createContext: () => {
      const context = new AudioContext()
      const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
      buffer.getChannelData(0).fill(0.5)
      vi.spyOn(context, 'decodeAudioData').mockResolvedValue(buffer)
      opened.push(context)
      return context
    },
    loadSound: () => Promise.resolve(null),
    loadSamples: (context) =>
      createSampleLoader({
        context,
        budget: 1,
        fetchJson: () => Promise.resolve(MANIFEST),
        fetchBytes: () => Promise.resolve(new ArrayBuffer(8)),
      }),
  })

const note = (key: number, at: number): Sound => ({
  kind: 'note',
  midi: midi(key),
  at,
  duration: 0.1,
  velocity: 0.5,
})

it.each<[string, readonly Sound[]]>([
  ['the clicks of a metronome', [{ kind: 'click', at: 0.1, accent: true }]],
  ['every note of a song with more samples than the app keeps', [note(60, 0), note(72, 0.1)]],
])('writes %s into the audio', async (_, sounds) => {
  const made = await pianoWithRoomForOneNote().bounce(sounds, 0.5)
  const heard = made?.getChannelData(0) ?? new Float32Array()
  expect(Math.max(...heard)).toBeGreaterThan(0.05)
})
