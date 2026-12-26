import { afterEach, expect, it } from 'vitest'
import { createSampleLoader } from './sample-loader'
import { createWebAudioOutput } from './web-audio'

const opened: AudioContext[] = []

afterEach(() => Promise.all(opened.splice(0).map((context) => context.close())))

it('has the small piano ready from the first touch, and leaves the grand for the first play', async () => {
  const asked: string[] = []
  const output = createWebAudioOutput({
    createContext: () => {
      const context = new AudioContext()
      opened.push(context)
      return context
    },
    loadSound: () => Promise.resolve(null),
    activated: () => true,
    loadSamples: (context) =>
      createSampleLoader({
        context,
        fetchBytes: (url) => {
          asked.push(url)
          return Promise.resolve(null)
        },
      }),
  })
  output.prime()
  await expect.poll(() => asked.length).toBeGreaterThan(20)
  expect(asked.filter((url) => !url.startsWith('/samples/piano-light/'))).toEqual([])
})

it('holds a Play for the small piano, and no longer than a moment', async () => {
  const output = createWebAudioOutput({
    createContext: () => {
      const context = new AudioContext()
      opened.push(context)
      return context
    },
    loadSound: () => Promise.resolve(null),
    activated: () => true,
    loadSamples: (context) =>
      createSampleLoader({ context, fetchBytes: () => new Promise(() => undefined) }),
  })
  const asked = performance.now()
  await output.soundsReady()
  expect(performance.now() - asked).toBeGreaterThan(250)
  expect(performance.now() - asked).toBeLessThan(1000)
})
