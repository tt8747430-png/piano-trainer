import { describe, expect, it } from 'vitest'
import { midi, type NoteLyrics } from '@/shared/lib/music'
import { condensedMusic } from './condense'
import { scoreToMei } from './mei'
import { notate } from './notate'
import type { TimedMusic, TimedNote } from './types'

const sung = (text: string): NoteLyrics => [{ text, hyphen: false, held: 0 }]

const note = (staff: number, startTick: number, lyrics: NoteLyrics): TimedNote => ({
  midi: midi(60 + staff),
  spelled: { letter: 'C', accidental: 0 },
  hand: 'staff',
  staff,
  startTick,
  durationTicks: 480,
  lyrics,
})

const music = (notes: readonly TimedNote[]): TimedMusic => ({
  key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
  meter: '4/4',
  bars: [{ startTick: 0, beats: 4 }],
  notes,
  chords: [],
  staves: [{ clef: 'treble' }, { clef: 'treble' }],
})

describe('condensed lyrics', () => {
  it('shows the words once when both voices sing them together, below the staff', () => {
    const { music: condensed } = condensedMusic(
      music([note(0, 0, sung('Si')), note(1, 0, sung('Si'))]),
      [['staff0', 'staff1']],
    )
    const [upper, lower] = condensed.notes
    expect(upper?.lyrics).toBeUndefined()
    expect(lower?.lyrics).toEqual(sung('Si'))
  })

  it('keeps both when the words differ', () => {
    const { music: condensed } = condensedMusic(
      music([note(0, 0, sung('Si')), note(1, 0, sung('lent'))]),
      [['staff0', 'staff1']],
    )
    expect(condensed.notes.map((each) => each.lyrics)).toEqual([sung('Si'), sung('lent')])
  })
})

describe('condensed rests', () => {
  it('keeps the mark of a rest in a voice that rests the whole bar', () => {
    const whole: TimedMusic = {
      ...music([note(0, 0, sung('Si'))]),
      rests: [
        {
          hand: 'staff',
          staff: 1,
          startTick: 0,
          durationTicks: 4 * 10080,
          marks: { dynamic: 'pp' },
        },
      ],
    }
    const mei = scoreToMei(notate(whole, { condensed: [['staff0', 'staff1']] }))
    expect(mei).toContain('<dynam')
    expect(mei).toMatch(/<dynam[^>]*>pp</)
  })
})
