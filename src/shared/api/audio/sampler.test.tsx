import { expect, it, vi } from 'vitest'
import { midi } from '@piano/music'
import { createSampleLoader } from './sample-loader'
import { createSampler } from './sampler'

const MANIFEST = {
  instrument: 'piano',
  set: 'test',
  licence: 'CC0-1.0',
  layers: [{ name: 'mp', upTo: 1 }],
  samples: [{ file: 'c4.m4a', layer: 'mp', midi: 60, bytes: 1, tune: 0 }],
}

it('asks for the list of sounds again after it failed to load', async () => {
  const asked: string[] = []
  const context = new OfflineAudioContext(1, 1, 44_100)
  const loader = createSampleLoader({
    context,
    fetchJson: (url) => {
      asked.push(url)
      return Promise.resolve(asked.length === 1 ? null : MANIFEST)
    },
    fetchBytes: () => Promise.resolve(null),
  })
  const sampler = createSampler(context, loader, 'piano')
  expect(await sampler.loaded()).toBe(false)
  await sampler.need(midi(60), 0.5)
  expect(await sampler.loaded()).toBe(true)
  expect(asked).toHaveLength(2)
})

it('sounds the app’s coming note after a key played just before it', async () => {
  const context = new OfflineAudioContext(1, 22_050, 44_100)
  const buffer = context.createBuffer(1, 44_100, 44_100)
  buffer.getChannelData(0).fill(0.5)
  vi.spyOn(context, 'decodeAudioData').mockResolvedValue(buffer)
  const loader = createSampleLoader({
    context,
    fetchJson: () => Promise.resolve(MANIFEST),
    fetchBytes: () => Promise.resolve(new ArrayBuffer(8)),
  })
  const sampler = createSampler(context, loader, 'piano')
  await sampler.need(midi(60), 0.5)
  sampler.start(midi(60), 1, 0.1, 1, context.destination)
  sampler.start(midi(60), 1, 0, 1, context.destination)?.release(0.02, 0.02)
  const heard = (await context.startRendering()).getChannelData(0)
  expect(heard[8820]).toBeCloseTo(0.5, 1)
})
