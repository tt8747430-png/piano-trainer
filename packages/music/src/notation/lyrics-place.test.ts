import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type NoteVoice, voiceField } from '@piano/music'
import { NOTATION_STYLE, type NotationStyle } from './beams'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { NotationLayout, TimedNote } from './types'

const word = (text: string, hyphen = false) => ({ text, hyphen, held: 0 })

const sung = (key: number, words: string, staff: number, voice: NoteVoice = 1): TimedNote => ({
  midi: midi(key),
  spelled: { letter: 'C', accidental: 0 },
  hand: 'staff',
  staff,
  startTick: 0,
  durationTicks: 4 * TICKS_PER_BEAT,
  lyrics: [word(words)],
  marks: { dynamic: 'p' },
  ...voiceField(voice),
})

const written = (
  notes: readonly TimedNote[],
  style: Partial<NotationStyle>,
  layout: NotationLayout = {},
) => {
  const score = notate(
    {
      key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      staves: [{ clef: 'treble' }, { clef: 'treble' }],
      notes,
      chords: [],
    },
    layout,
  )
  const mei = scoreToMei(score, { style: { ...NOTATION_STYLE, ...style } })
  return {
    words: Object.fromEntries(
      [...mei.matchAll(/<verse ([^>]*)>(?:<label>.*?<\/label>)?<syl[^>]*>(.*?)<\/syl>/g)].map(
        ([, attrs = '', text = '']) => [text, attrs.includes('place="above"') ? 'above' : 'below'],
      ),
    ),
    dynamics: [...mei.matchAll(/<dynam [^>]*place="(\w+)"/g)].map(([, place]) => place),
  }
}

const OPEN = [sung(72, 'high', 0), sung(60, 'low', 1)]
const CLOSED = [sung(72, 'high', 0), sung(60, 'low', 0, 2)]
const CONDENSED: NotationLayout = { condensed: [['staff0', 'staff1']] }

describe('where the lyrics of each voice stand', () => {
  it.each<
    [string, readonly TimedNote[], Partial<NotationStyle>, NotationLayout, Record<string, string>]
  >([
    ['the song’s place', OPEN, { lyricsPlace: 'above' }, {}, { high: 'above', low: 'above' }],
    [
      'one staff above, the other below',
      OPEN,
      { lyricsPlaces: { staff0: { 1: 'above' } } },
      {},
      { high: 'above', low: 'below' },
    ],
    [
      'one voice of a staff above, the other below',
      CLOSED,
      { lyricsPlaces: { staff0: { 1: 'above' } } },
      {},
      { high: 'above', low: 'below' },
    ],
    [
      'a voice below in a song with lyrics above',
      CLOSED,
      { lyricsPlace: 'above', lyricsPlaces: { staff0: { 2: 'below' } } },
      {},
      { high: 'above', low: 'below' },
    ],
    ['two staves condensed', OPEN, {}, CONDENSED, { high: 'above', low: 'below' }],
    [
      'two staves condensed, each voice as chosen',
      OPEN,
      { lyricsPlaces: { staff0: { 1: 'below' }, staff1: { 1: 'above' } } },
      CONDENSED,
      { high: 'below', low: 'above' },
    ],
  ])('%s', (_what, notes, style, layout, expected) => {
    expect(written(notes, style, layout).words).toEqual(expected)
  })

  it('leaves the dynamics under a staff whose lyrics stand above', () => {
    expect(written(OPEN, { lyricsPlaces: { staff0: { 1: 'above' } } }).dynamics).toEqual([
      'below',
      'above',
    ])
  })
})
