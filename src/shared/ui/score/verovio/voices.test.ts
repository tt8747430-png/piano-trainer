import { describe, expect, it } from 'vitest'
import {
  midi,
  TICKS_PER_BEAT,
  type Letter,
  type OtherVoice,
  type SpelledNote,
} from '@/shared/lib/music'
import { notate, scoreToMei, type TimedNote } from '@/shared/lib/notation'
import { engraveMei } from './toolkit'

const note = (
  key: number,
  letter: Letter,
  beat: number,
  beats: number,
  voice?: OtherVoice,
): TimedNote => {
  const spelled: SpelledNote = { letter, accidental: 0 }
  return {
    midi: midi(key),
    spelled,
    hand: 'rh',
    startTick: beat * TICKS_PER_BEAT,
    durationTicks: beats * TICKS_PER_BEAT,
    ...(voice ? { voice } : {}),
  }
}

const engraved = async (notes: readonly TimedNote[]) => {
  const mei = scoreToMei(
    notate({
      key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      chords: [],
      notes,
    }),
  )
  const [svg = ''] = await engraveMei(mei, { scale: 40 })
  return svg
}

const stemOf = (svg: string, id: string): 'up' | 'down' | null => {
  const found = new RegExp(
    `id="${id}" class="note">\\s*<g class="notehead">\\s*<use [^>]*translate\\(\\d+, (\\d+)\\)[^>]*/>\\s*</g>\\s*<g [^>]*class="stem">\\s*<path d="M\\d+ (\\d+) L\\d+ (\\d+)"`,
  ).exec(svg)
  if (!found) return null
  const [, head = '0', from = '0', to = '0'] = found
  return Math.min(Number(from), Number(to)) < Number(head) ? 'up' : 'down'
}

describe('four voices engraved', () => {
  it('draws voices 1 and 3 stems up, 2 and 4 stems down, each layer named for its voice', async () => {
    const svg = await engraved([
      note(81, 'A', 0, 2),
      note(76, 'E', 2, 2, 2),
      note(72, 'C', 1, 1, 3),
      note(67, 'G', 0, 2, 4),
    ])
    expect(stemOf(svg, 'n-treble-0-1-0')).toBe('up')
    expect(stemOf(svg, 'n-treble-20160-2-0')).toBe('down')
    expect(stemOf(svg, 'n-treble-10080-3-0')).toBe('up')
    expect(stemOf(svg, 'n-treble-0-4-0')).toBe('down')
    expect(svg).toContain('class="layer voice-3"')
    expect(svg).toContain('class="layer voice-4"')
    expect(svg).toContain('id="r-treble-0-2"')
    expect(svg).toContain('id="r-treble-0-3"')
  })
})
