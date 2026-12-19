import { describe, expect, it } from 'vitest'
import { parseManifest, SAMPLE_LICENCES } from './sample-manifest'

const manifest = (changes: Record<string, unknown> = {}, sample: Record<string, unknown> = {}) => ({
  instrument: 'organ',
  set: 'MS Basic, Percussive Organ',
  licence: 'MIT',
  layers: [{ name: 'normal', upTo: 1 }],
  samples: [{ file: 'normal/C4.m4a', midi: 60, layer: 'normal', bytes: 100, ...sample }],
  ...changes,
})

describe('a sample set’s licence', () => {
  it.each(['CC0-1.0', 'public-domain', 'CC-BY-3.0', 'CC-BY-4.0', 'MIT'])('allows %s', (licence) => {
    expect(parseManifest(manifest({ licence }))?.licence).toBe(licence)
  })

  it.each(['CC-BY-SA-4.0', 'CC-BY-NC-4.0', 'GPL-3.0', 'unknown', ''])('refuses %s', (licence) => {
    expect(parseManifest(manifest({ licence }))).toBeNull()
  })

  it('lists only open licences that need at most a credit', () => {
    expect(SAMPLE_LICENCES).toEqual(['CC0-1.0', 'public-domain', 'CC-BY-3.0', 'CC-BY-4.0', 'MIT'])
  })
})

describe('a sample’s loop', () => {
  it('keeps the loop of a sustaining sample, in seconds', () => {
    const loop = { start: 0.5, end: 1.8 }
    expect(parseManifest(manifest({}, { loop }))?.samples[0]?.loop).toEqual(loop)
  })

  it('leaves a sample without a loop to ring out', () => {
    expect(parseManifest(manifest())?.samples[0]).not.toHaveProperty('loop')
  })

  it.each([{ start: 1.8, end: 0.5 }, { start: -1, end: 0.5 }, { start: 0.5 }, 'whole'])(
    'refuses a set with a broken loop %j',
    (loop) => {
      expect(parseManifest(manifest({}, { loop }))).toBeNull()
    },
  )
})
