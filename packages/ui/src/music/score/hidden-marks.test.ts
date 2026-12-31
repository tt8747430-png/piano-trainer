import { describe, expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT, type NoteMarks, type SpelledNote } from '@piano/music'
import {
  barMarkId,
  notate,
  scoreToMei,
  type TimedMusic,
  type TimedNote,
} from '@piano/music/notation'
import { unprintedIds } from './hidden-marks'

const BEAT = TICKS_PER_BEAT
const C: SpelledNote = { letter: 'C', accidental: 0 }

const note = (beat: number, marks?: NoteMarks): TimedNote => ({
  midi: midi(72),
  spelled: C,
  hand: 'rh',
  startTick: beat * BEAT,
  durationTicks: BEAT,
  ...(marks ? { marks } : {}),
  lyrics: [{ text: 'la', hyphen: false, held: 0 }],
})

const music: TimedMusic = {
  key: { tonic: C, minor: false },
  meter: '4/4',
  bars: [
    {
      startTick: 0,
      beats: 4,
      tempoChanges: [
        { tempo: 90, at: BEAT },
        { tempo: 80, at: 2 * BEAT, hidden: true },
      ],
    },
  ],
  notes: [
    note(0, { dynamic: 'p', answers: ['notes', 'dynamic'] }),
    note(1, { answers: ['lyrics'] }),
    note(2, { dynamic: 'f', hidden: ['dynamic'] }),
    note(3),
  ],
  spans: [{ kind: 'slur', hand: 'rh', from: 0, to: 3 * BEAT, answer: true }],
  chords: [
    { startTick: 0, symbol: 'C', look: 'answer' },
    { startTick: 2 * BEAT, symbol: 'F' },
  ],
}

describe('answers left blank on a student copy', () => {
  it('prints answers when the layout shows them, and hidden marks never', () => {
    expect(unprintedIds(notate(music), false)).toEqual({
      ids: [`k-treble-${2 * BEAT}-1-dynamic`, barMarkId(0, 'tempo', 1)],
      events: [],
    })
  })

  it('hides a hidden dynamic written at a rest', () => {
    const atRest: TimedMusic = {
      ...music,
      notes: [note(1)],
      rests: [
        {
          hand: 'rh',
          startTick: 0,
          durationTicks: BEAT,
          marks: { dynamic: 'p', hidden: ['dynamic'] },
        },
      ],
      spans: [],
    }
    expect(unprintedIds(notate(atRest), false).ids).toContain('k-treble-0-1-dynamic')
  })

  it('hides a hidden fermata on a note tied over from the line before', () => {
    const tied: TimedMusic = {
      ...music,
      continued: true,
      notes: [
        {
          ...note(-1, { articulations: ['fermata'], hidden: ['fermata'] }),
          durationTicks: 2 * BEAT,
        },
      ],
      spans: [],
    }
    const { ids } = unprintedIds(notate(tied), false)
    expect(scoreToMei(notate(tied))).toContain(`<fermata xml:id="k-treble-${-BEAT}-1-fermata"`)
    expect(ids).toContain(`k-treble-${-BEAT}-1-fermata`)
  })

  it('leaves blanks for answered notes, marks, lyrics, slurs and chord symbols', () => {
    const score = notate(music, { answersHidden: true })
    expect(score.answersHidden).toBe(true)
    const { ids, events } = unprintedIds(score, false)
    expect(events).toEqual(['n-treble-0-1-0'])
    expect(ids).toEqual(
      expect.arrayContaining([
        'k-treble-0-1-dynamic',
        'k-treble-0-1-tie72',
        `v-treble-${BEAT}-1-0`,
        `k-treble-${2 * BEAT}-1-dynamic`,
        `k-treble-0-1-slur_${3 * BEAT}`,
        'harm-0',
      ]),
    )
    expect(ids).not.toContain(`harm-${2 * BEAT}`)
    expect(ids).not.toContain('v-treble-0-1-0')
  })

  it('names each chord symbol so its answer can be blanked on a page', () => {
    const mei = scoreToMei(notate(music), { chordSymbols: true })
    expect(mei).toContain('<harm xml:id="harm-0"')
  })
})
