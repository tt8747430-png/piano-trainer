import { describe, expect, it } from 'vitest'
import { parseNoteInOctave, TICKS_PER_BEAT, type Clef } from '@piano/music'
import { keyNamed } from '../theory/testing'
import { scoreToMei } from './mei'
import { notate } from './notate'
import { systemScore } from './system-score'
import { instrumentsInForce } from './instrument-in-force'
import type { NotationLayout, TimedMusic, TimedNote } from './types'

const played = (staff: number, name: string, beat: number, beats: number): TimedNote => {
  const read = parseNoteInOctave(name)
  if (!read) throw new Error(`not a note: ${name}`)
  return {
    midi: read.midi,
    spelled: read.note,
    hand: 'staff',
    staff,
    startTick: beat * TICKS_PER_BEAT,
    durationTicks: beats * TICKS_PER_BEAT,
  }
}

const music = (
  bars: number,
  notes: readonly TimedNote[],
  second: { readonly clef: Clef; readonly transposition?: number } = { clef: 'treble' },
): TimedMusic => ({
  key: keyNamed('C'),
  meter: '4/4',
  bars: Array.from({ length: bars }, (_, bar) => ({
    startTick: bar * 4 * TICKS_PER_BEAT,
    beats: 4,
  })),
  notes,
  chords: [],
  staves: [{ clef: 'treble' }, second, { clef: 'bass' }],
  piano: false,
})

const SWITCHING: NotationLayout = {
  switching: [
    {
      instruments: [
        { staves: ['staff0'], name: 'Flute', warning: 'To Flute' },
        { staves: ['staff1'], name: 'Clarinet', warning: 'To Clarinet' },
      ],
    },
  ],
}

const labelled = (score: ReturnType<typeof notate>) =>
  score.measures.flatMap(({ labels = [] }, bar) =>
    labels.map(({ text, tick, staff }) => `${bar} ${staff} ${tick / TICKS_PER_BEAT} ${text}`),
  )

const notesOn = (score: ReturnType<typeof notate>, staff: 'staff0' | 'staff1') =>
  score.measures.map(({ staves }) =>
    (staves[staff] ?? []).flatMap(({ events }) =>
      events.flatMap((event) =>
        event.kind === 'notes'
          ? event.notes.map(({ spelled, octave, accidental }) => {
              const sign =
                accidental === null ? '' : accidental > 0 ? '#' : accidental < 0 ? 'b' : 'n'
              return `${spelled.letter}${sign}${octave}`
            })
          : [],
      ),
    ),
  )

describe('a change of instrument inside a bar', () => {
  const inBar = [played(0, 'C5', 0, 2), played(1, 'D5', 2, 2), played(1, 'E5', 4, 4)]

  it('stays on the player’s one staff, with the new name where it starts', () => {
    const score = notate(music(3, [...inBar, played(0, 'F5', 8, 4)]), SWITCHING)
    expect(score.staves).toEqual(['staff0', 'staff2'])
    expect(notesOn(score, 'staff0')).toEqual([['C5', 'D5'], ['E5'], ['F5']])
    expect(labelled(score)).toEqual([
      '0 staff0 2 Clarinet',
      '0 staff0 0 To Clarinet',
      '1 staff0 4 To Flute',
      '2 staff0 8 Flute',
    ])
  })

  it('writes the new transposition, key and clef from that note on', () => {
    const whole = music(2, inBar, { clef: 'bass', transposition: 2 })
    const score = notate(whole, SWITCHING)
    expect(notesOn(score, 'staff0')).toEqual([['C5', 'E5'], ['F5']])
    const [first = '', second = ''] = scoreToMei(score).split('<measure ').slice(1)
    expect(first).toMatch(
      /dur="2"[^>]*\/><clef [^>]*shape="F"[^>]*line="4"\/><keySig sig="2s"\/><note[^>]*pname="e"/,
    )
    expect(second).not.toContain('<clef')
    expect(second).not.toContain('key.sig')
  })

  it('cancels the old key where the new one is open', () => {
    const back = [played(1, 'C5', 0, 2), played(0, 'C5', 2, 2)]
    const mei = scoreToMei(notate(music(1, back, { clef: 'treble', transposition: 2 }), SWITCHING))
    expect(mei).toContain(
      '<keySig><keyAccid loc="8" accid="n"/><keyAccid loc="5" accid="n"/></keySig><keySig sig="0"/>',
    )
  })

  it('forgets the accidentals written for the instrument before', () => {
    const notes = [played(0, 'G#5', 0, 1), played(0, 'G#5', 1, 1), played(1, 'F#5', 2, 2)]
    const whole = music(1, notes, { clef: 'treble', transposition: 2 })
    expect(notesOn(notate(whole, SWITCHING), 'staff0')).toEqual([['G#5', 'G5', 'G#5']])
  })

  it('keeps them through the bar where the key signature stays', () => {
    const notes = [played(0, 'F#5', 0, 2), played(1, 'F#5', 2, 2)]
    expect(notesOn(notate(music(1, notes), SWITCHING), 'staff0')).toEqual([['F#5', 'F5']])
  })

  it('gives every voice of the new instrument its clef', () => {
    const low: TimedNote = { ...played(1, 'C3', 2, 2), voice: 2 }
    const whole = music(1, [played(0, 'C5', 0, 2), played(1, 'E3', 2, 2), low], { clef: 'bass' })
    expect(scoreToMei(notate(whole, SWITCHING))).toMatch(
      /<layer n="2"[^>]*>.*<clef sameas="#clef-0-1-20160"\/><note/,
    )
  })

  it('breaks the beam there', () => {
    const eighths = [0, 0.5, 1, 1.5].map((beat) => played(beat < 1 ? 0 : 1, 'C5', beat, 0.5))
    const mei = scoreToMei(notate(music(1, eighths, { clef: 'bass' }), SWITCHING))
    expect(mei.match(/<beam/g)).toHaveLength(2)
  })

  it('names the instrument on the lines that follow', () => {
    const score = notate(music(4, [...inBar, played(1, 'E5', 8, 8)]), SWITCHING)
    const { instruments, measures } = systemScore(score, 1, 4)
    expect(instrumentsInForce({ measures, ...(instruments ? { instruments } : {}) }, 0)).toEqual(
      new Map([['staff0', 'Clarinet']]),
    )
  })
})

describe('two instruments of one player sounding together', () => {
  const both = [
    played(0, 'C5', 0, 4),
    played(0, 'D5', 4, 4),
    played(1, 'E5', 6, 2),
    played(1, 'F5', 12, 4),
  ]

  it('take a staff each in that bar only', () => {
    const score = notate(music(4, both), SWITCHING)
    expect(score.staves).toEqual(['staff0', 'staff1', 'staff2'])
    expect(notesOn(score, 'staff0')).toEqual([['C5'], ['D5'], [], ['F5']])
    expect(notesOn(score, 'staff1')).toEqual([[], ['E5'], [], []])
    expect(score.measures.map(({ absent }) => absent)).toEqual([
      ['staff1'],
      undefined,
      ['staff1'],
      ['staff1'],
    ])
  })

  it('leave the second staff out of the lines where they take turns', () => {
    const score = notate(music(4, both), SWITCHING)
    expect(systemScore(score, 2, 4).staves).toEqual(['staff0', 'staff2'])
  })

  it('keep their own staves through a note held into the bar', () => {
    const held = [played(1, 'E5', 0, 6), played(0, 'C5', 4, 4)]
    const score = notate(music(2, held), SWITCHING)
    expect(notesOn(score, 'staff1')).toEqual([['E5'], ['E5']])
    expect(notesOn(score, 'staff0')).toEqual([[], ['C5']])
  })
})

it('a cue is not one of the player’s instruments', () => {
  const notes = [
    played(0, 'C5', 0, 4),
    played(1, 'D5', 4, 4),
    played(2, 'C3', 8, 4),
    played(1, 'E5', 12, 4),
  ]
  const cues = [{ staff: 'staff0', from: 'staff2', first: 2, last: 2, name: 'Bass' }] as const
  const score = notate(music(4, notes), { ...SWITCHING, staves: ['staff0', 'staff1'], cues })
  expect(labelled(score)).toEqual([
    '0 staff0 0 To Clarinet',
    '1 staff0 4 Clarinet',
    '2 staff0 8 Bass',
  ])
})
