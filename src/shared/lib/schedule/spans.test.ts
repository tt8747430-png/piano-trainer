import { describe, expect, it } from 'vitest'
import type { PerformanceNote } from '@piano/music/arrangement'
import { midi, note, type NoteMarks, type PlacedRest, type PlacedSpan } from '@piano/music'
import { joinedNotes } from './legato'
import { loudness } from './marks'

const played = (startTick: number, marks?: NoteMarks): PerformanceNote => ({
  midi: midi(60),
  spelled: note('C'),
  hand: 'staff',
  staff: 0,
  startTick,
  durationTicks: 4,
  velocity: 1,
  ...(marks ? { marks } : {}),
})

describe('playback reads slurs and hairpins as spans', () => {
  it('joins the notes under a slur, its end note too', () => {
    const notes = [0, 4, 8, 12].map((tick) => played(tick))
    const slur: PlacedSpan = { kind: 'slur', from: 4, to: 8, hand: 'staff', staff: 0 }
    expect([...joinedNotes(notes, [slur])]).toEqual([1, 2])
    expect([...joinedNotes(notes, [{ ...slur, staff: 1 }])]).toEqual([])
  })

  it('joins the notes of both hands under a slur from one to the other', () => {
    const at = (hand: 'rh' | 'lh', startTick: number) => ({ hand, startTick })
    const phrase = [at('lh', 0), at('rh', 0), at('lh', 480), at('rh', 960), at('rh', 1440)]
    const across = { kind: 'slur', hand: 'lh', from: 0, to: 960, endsOn: 'above' } as const
    expect([...joinedNotes(phrase, [across])]).toEqual([0, 2, 3])
  })

  it('swells from p to the f at the hairpin’s end', () => {
    const notes = [played(0, { dynamic: 'p' }), played(4), played(8, { dynamic: 'f' })]
    const hairpin: PlacedSpan = {
      kind: 'hairpin',
      form: 'cresc',
      from: 0,
      to: 8,
      hand: 'staff',
      staff: 0,
    }
    const [first = 0, middle = 0, last = 0] = loudness(notes, [hairpin])
    expect(middle).toBeGreaterThan(first)
    expect(last).toBeGreaterThan(middle)
    expect(middle).toBeCloseTo((first + last) / 2)
  })

  it('starts a hairpin where no note sounds and takes a dynamic from a rest', () => {
    const notes = [played(0), played(8), played(12)]
    const hairpin: PlacedSpan = {
      kind: 'hairpin',
      form: 'dim',
      from: 4,
      to: 12,
      hand: 'staff',
      staff: 0,
      niente: true,
    }
    const [first = 0, second = 0, third = 0] = loudness(notes, [hairpin])
    expect(second).toBeLessThan(first)
    expect(third).toBe(0)
    const rest: PlacedRest = {
      startTick: 4,
      durationTicks: 4,
      marks: { dynamic: 'pp' },
      hand: 'staff',
      staff: 0,
    }
    const [, quiet = 0] = loudness(notes, [], [rest])
    expect(quiet).toBeLessThan(first)
  })

  it('plays a dynamic on every voice of its staff, a voice-specific one on its voice only', () => {
    const voiced = (tick: number, voice?: 2, marks?: NoteMarks): PerformanceNote => ({
      ...played(tick, marks),
      ...(voice ? { voice } : {}),
    })
    const [, shared = 0] = loudness([voiced(0, undefined, { dynamic: 'pp' }), voiced(4, 2)])
    const [, own = 0] = loudness([
      voiced(0, undefined, { dynamic: 'pp', dynamicVoice: true }),
      voiced(4, 2),
    ])
    expect(shared).toBeLessThan(own)
    expect(own).toBe(1)
  })

  it.each(['pp', 'sfz'] as const)(
    'plays %s on the whole chord, whichever note carries it',
    (dynamic) => {
      const levels = loudness([played(0), played(4), played(4, { dynamic }), played(4)])
      expect(levels[1]).toBe(levels[2])
      expect(levels[3]).toBe(levels[2])
      expect(levels[2]).not.toBe(levels[0])
    },
  )
})
