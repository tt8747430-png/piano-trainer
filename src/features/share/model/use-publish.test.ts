import { describe, expect, it } from 'vitest'
import { detailsRead, publicNameOf, publishSaidOf } from './use-publish'

describe('publicNameOf', () => {
  const profile = { name: 'Clara', public: true }

  it.each([
    [profile, 'Clara'],
    [{ ...profile, public: false }, 'A learner'],
    [{ ...profile, name: '' }, 'A learner'],
    [null, 'A learner'],
  ])('names %o %s', (author, name) => {
    expect(publicNameOf(author, 'A learner')).toBe(name)
  })
})

describe('publishSaidOf', () => {
  it('says the limit when the server refuses with the publishing limit code', () => {
    expect(publishSaidOf({ ok: false, reason: 'refused', code: 'P0429' })).toBe('limit')
  })

  it('says it failed for any other refusal', () => {
    expect(publishSaidOf({ ok: false, reason: 'refused', code: '42501' })).toBe('failed')
    expect(publishSaidOf({ ok: false, reason: 'failed' })).toBe('failed')
  })

  it('says offline when offline', () => {
    expect(publishSaidOf({ ok: false, reason: 'offline' })).toBe('offline')
  })
})

describe('detailsRead', () => {
  const entry = {
    title: 'Waltz',
    saves: 3,
    meta: { description: 'A slow waltz', licence: 'cc-by' },
  } as const

  it('tells a public entry that could not be read from one with nothing written in it', () => {
    expect(detailsRead('waltz', { ok: false, reason: 'failed' })).toEqual({
      id: 'waltz',
      read: false,
    })
    expect(detailsRead('waltz', { ok: true, value: null })).toEqual({ id: 'waltz', read: false })
    expect(detailsRead('waltz', { ok: true, value: { entry, body: { title: 'Valse' } } })).toEqual({
      id: 'waltz',
      read: true,
      face: { title: 'Waltz', description: 'A slow waltz', tags: [], licence: 'cc-by' },
      saves: 3,
    })
  })

  it.each([
    ['song', { title: 'Waltz' }],
    ['pattern', { name: 'Waltz' }],
  ])('leaves a %s its own name when it was published under it', (_, body) => {
    expect(detailsRead('waltz', { ok: true, value: { entry, body } })).toMatchObject({
      face: { description: 'A slow waltz', licence: 'cc-by' },
    })
    expect(detailsRead('waltz', { ok: true, value: { entry, body } })).not.toHaveProperty(
      'face.title',
    )
  })

  const composerShown = (published: string | undefined, own: string | undefined) => {
    const read = detailsRead('waltz', {
      ok: true,
      value: {
        entry: { ...entry, meta: { ...entry.meta, ...(published ? { composer: published } : {}) } },
        body: { title: 'Waltz', ...(own ? { header: { composer: own } } : {}) },
      },
    })
    return read.read ? read.face.composer : null
  }

  it('follows the song for its composer unless another was published', () => {
    expect(composerShown('Chopin', 'Chopin')).toBeUndefined()
    expect(composerShown(undefined, undefined)).toBeUndefined()
    expect(composerShown('F. Chopin', 'Chopin')).toBe('F. Chopin')
    expect(composerShown(undefined, 'Chopin')).toBe('')
  })

  it('keeps the tags published, none included', () => {
    expect(detailsRead('waltz', { ok: true, value: { entry, body: {} } })).toMatchObject({
      face: { tags: [] },
    })
  })
})
