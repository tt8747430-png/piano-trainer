import { describe, expect, it } from 'vitest'
import { publicNameOf, publishSaidOf } from './use-publish'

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
