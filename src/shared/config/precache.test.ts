import { matchesGlob } from 'node:path'
import { describe, expect, it } from 'vitest'
import { CHOSEN_SAMPLE_SETS, SAMPLE_SETS } from '../api/audio/sample-files.ts'
import { PRECACHED_FILES } from './precache.ts'

const kept = (file: string) =>
  PRECACHED_FILES.globPatterns.some((pattern) => matchesGlob(file, pattern)) &&
  !PRECACHED_FILES.globIgnores.some((pattern) => matchesGlob(file, pattern))

const names = (files: Record<string, unknown>) =>
  Object.keys(files).map((path) => path.split('/').slice(2).join('/'))

const assets = names(
  import.meta.glob(['/src/**/*.*', '!/src/**/*.{ts,tsx,css,json,md,snap}'], { query: '?url' }),
)
const samples = names(import.meta.glob('/public/samples/**/*.m4a', { query: '?url' }))
const manifests = names(import.meta.glob('/public/samples/*/manifest.json', { query: '?url' }))

const DOWNLOADED_WHEN_PLAYED: readonly string[] = [SAMPLE_SETS.piano, ...CHOSEN_SAMPLE_SETS]
const setOf = (file: string) => file.split('/')[1] ?? ''

describe('the files kept for use without a connection', () => {
  it('has every picture, model, sound and font a screen loads', () => {
    expect(assets.length).toBeGreaterThan(0)
    expect(assets.filter((file) => !kept(file))).toEqual([])
  })

  it('has the manifest of every sample set, since no sound plays without it', () => {
    expect(manifests).toHaveLength(Object.keys(SAMPLE_SETS).length)
    expect(manifests.filter((file) => !kept(file))).toEqual([])
  })

  it('has the samples of every set but those downloaded when first played', () => {
    const left = new Set(samples.filter((file) => !kept(file)).map(setOf))
    expect([...left].toSorted()).toEqual(DOWNLOADED_WHEN_PLAYED.toSorted())
    const both = samples.filter(kept).map(setOf)
    expect(both.filter((set) => left.has(set))).toEqual([])
  })

  it('leaves out the admin code and words, which only an admin’s browser fetches', () => {
    expect(kept('assets/admin-CFlH_Kib.js')).toBe(false)
    expect(kept('assets/admin-gate-CFlH_Kib.js')).toBe(true)
  })
})
