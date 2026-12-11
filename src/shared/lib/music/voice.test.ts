import { describe, expect, it } from 'vitest'
import { exchangedVoice, NOTE_VOICES, voiceField, voiceNumbered, voiceOf, voiceStem } from './voice'

describe('a note’s voice on its staff', () => {
  it('is voice 1 when it names none, and names only voices 2 to 4', () => {
    expect(voiceOf({})).toBe(1)
    expect(voiceOf({ voice: 3 })).toBe(3)
    expect(NOTE_VOICES.map(voiceField)).toEqual([{}, { voice: 2 }, { voice: 3 }, { voice: 4 }])
  })

  it('stems voices 1 and 3 up and voices 2 and 4 down, and exchanges 1 with 2 and 3 with 4, as Dorico', () => {
    expect(NOTE_VOICES.map(voiceStem)).toEqual(['up', 'down', 'up', 'down'])
    expect(NOTE_VOICES.map(exchangedVoice)).toEqual([2, 1, 4, 3])
  })

  it('reads a voice from its number, and none past voice 4', () => {
    expect(['1', '4', '5', '', 'x'].map(voiceNumbered)).toEqual([
      1,
      4,
      undefined,
      undefined,
      undefined,
    ])
  })
})
