import * as v from 'valibot'
import { describe, expect, it } from 'vitest'
import { playbackOptionsSchema, savedPlayback } from './playback-options'

describe('a song’s playback options', () => {
  it('keeps what differs from the standard, snapped and clamped to its range', () => {
    expect(savedPlayback({ staccatoLength: 31, dynamicRange: 400, accentStress: 130 })).toEqual({
      staccatoLength: 30,
      dynamicRange: 150,
    })
  })

  it('keeps nothing when every option is standard or unreadable', () => {
    expect(savedPlayback({ staccatoLength: 50, accentStress: 'loud' })).toBeUndefined()
    expect(savedPlayback(null)).toBeUndefined()
  })

  it('refuses an unknown option or one out of range in catalog bodies', () => {
    expect(v.is(playbackOptionsSchema, { dynamicRange: 120 })).toBe(true)
    expect(v.is(playbackOptionsSchema, { dynamicRange: 300 })).toBe(false)
    expect(v.is(playbackOptionsSchema, { swing: 60 })).toBe(false)
  })
})
