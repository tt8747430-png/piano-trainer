import { expect, it } from 'vitest'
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
