import { describe, expect, it } from 'vitest'
import { SAMPLE_SETS } from './sample-files'
import { parseManifest } from './sample-manifest'

const manifests = import.meta.glob<unknown>('/public/samples/*/manifest.json', {
  eager: true,
  import: 'default',
})

describe('the sample sets the app plays', () => {
  it.each(Object.entries(SAMPLE_SETS))('%s has a manifest with an allowed licence', (_, folder) => {
    const manifest = parseManifest(manifests[`/public/samples/${folder}/manifest.json`])
    expect(manifest).not.toBeNull()
    expect(manifest?.samples.length).toBeGreaterThan(0)
  })

  it('serves no set the app does not play', () => {
    const folders = Object.keys(manifests).map((path) => path.split('/').at(-2))
    expect(folders.toSorted()).toEqual(Object.values(SAMPLE_SETS).toSorted())
  })

  it('loops every organ sample, so a held chord sounds as long as it is held', () => {
    for (const folder of [SAMPLE_SETS.organ, SAMPLE_SETS.churchOrgan]) {
      const manifest = parseManifest(manifests[`/public/samples/${folder}/manifest.json`])
      expect(manifest?.samples.every((sample) => sample.loop !== undefined)).toBe(true)
    }
  })
})
