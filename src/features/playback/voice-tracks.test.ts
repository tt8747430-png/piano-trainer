import { describe, expect, it } from 'vitest'
import { midi } from '@/shared/lib/music'
import type { NoteSound } from '@/shared/lib/schedule'
import { mixGain } from './mix'
import { readStaves, stavesParam, withNextSound, withSolo } from './staves'

const note = (voice?: 2 | 3 | 4): NoteSound => ({
  kind: 'note',
  midi: midi(60),
  at: 0,
  duration: 1,
  velocity: 0.2,
  part: 'rh',
  ...(voice ? { voice } : {}),
})

describe('a voice as its own track', () => {
  it('mutes, halves and solos one voice of a staff, and keeps it in the link', () => {
    const muted = withNextSound(withNextSound({}, 'treble:v2'), 'treble:v2')
    expect(stavesParam(muted)).toBe('uv20s1')
    expect(readStaves('uv20s1')).toEqual(muted)
    const gain = mixGain(() => ({ 'treble:v2': 0, 'treble:v1': 0.5 }))
    expect(gain(note(2))).toBe(0)
    expect(gain(note())).toBe(0.5)
    const tracks = ['treble', 'treble:v1', 'treble:v2', 'bass'] as const
    const solo = withSolo({}, ['treble', 'treble:v2'], tracks)
    expect(solo).toEqual({
      'treble:v1': { play: false, show: true },
      bass: { play: false, show: true },
    })
  })
})
