import { describe, expect, it } from 'vitest'
import { lookFor } from './look-for'

const quiet = { onInstalled: () => {}, onLost: () => {} }

describe('lookFor', () => {
  it('answers timedOut when the look does not end in time', async () => {
    const registration = {
      waiting: null,
      installing: null,
      update: () => new Promise<never>(() => {}),
    }
    expect(await lookFor(registration, quiet, 5)).toBe('timedOut')
  })

  it('answers none when no version is waiting or installing', async () => {
    const registration = { waiting: null, installing: null, update: () => Promise.resolve() }
    expect(await lookFor(registration, quiet, 1000)).toBe('none')
  })
})
