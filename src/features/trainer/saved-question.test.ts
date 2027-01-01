import { describe, expect, it } from 'vitest'
import { drawRound, type Asks } from './draw'
import type { Question } from './round-machine'
import { questionOf, savedOf } from './saved-question'
import { trainerOf } from './trainers'
import { CUSTOM, drillsOf, type TrainerId, type TrainerView } from './trainer-view'

const TRAINERS = [
  'chords',
  'intervals',
  'build-scale',
  'scales-by-ear',
  'progressions-by-ear',
  'cadences',
  'reading-notes',
  'key-signatures',
  'key-degrees',
  'chord-role',
] as const satisfies readonly TrainerId[]

const MODES: readonly Question['mode'][] = [
  'build-chord',
  'name-chord',
  'chord-card',
  'build-scale',
  'name-interval',
  'build-interval',
  'interval-card',
  'name-scale',
  'read-note',
  'key-signature',
  'key-degrees',
  'name-progression',
  'name-cadence',
  'cadence-card',
  'chord-role',
]

function seeded(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const CUSTOM_VIEWS: readonly Partial<TrainerView>[] = [
  { chords: 'maj7,dim,sus4', roots: 'Gb,F#,Bb', inversions: true, arpeggio: true },
  { chords: 'n9,five,add9,n13', roots: 'C', inversions: true },
  { intervals: 'm2,A4,M13', ways: 'up,down,together', roots: 'Eb,C#' },
  { kinds: 'major,harmonic,dorian', descending: true },
]

function everyAsks(): Asks[] {
  return TRAINERS.flatMap((id) => {
    const trainer = trainerOf(id)
    const drills = drillsOf(trainer.id).length > 0 ? drillsOf(trainer.id) : [undefined]
    const sides = trainer.sides.length > 0 ? trainer.sides : [undefined]
    const levels = trainer.custom.length > 0 ? [...trainer.levels, CUSTOM] : trainer.levels
    return levels.flatMap((level) =>
      drills.flatMap((drill) =>
        sides.flatMap((show) =>
          (level === CUSTOM ? CUSTOM_VIEWS : [{}]).map((custom) =>
            trainer.asks(level, {
              rounds: 10,
              ...(drill ? { drill } : {}),
              ...(show ? { show } : {}),
              ...custom,
            }),
          ),
        ),
      ),
    )
  })
}

function everyQuestion(): Question[] {
  const random = seeded(7)
  return everyAsks().flatMap((asks) =>
    Array.from({ length: 12 }, (_, index) => drawRound(asks, { index, random })),
  )
}

describe('a saved question', () => {
  const questions = everyQuestion()

  it('is drawn in every mode the trainer asks', () => {
    expect(new Set(questions.map((question) => question.mode))).toEqual(new Set(MODES))
  })

  it.each(MODES)('reads back as the same %s question', (mode) => {
    const asked = questions.filter((question) => question.mode === mode)
    expect(asked.length).toBeGreaterThan(0)
    for (const question of asked) expect(questionOf(savedOf(question))).toEqual(question)
  })

  it('keeps a question short', () => {
    const longest = Math.max(...questions.map((question) => savedOf(question).length))
    expect(longest).toBeLessThan(200)
  })

  it('writes a note with its accidentals in plain letters', () => {
    const question = questions.find((each) => each.mode === 'read-note')
    expect(question && savedOf(question)).toMatch(/^\["read-note",\d+,"[A-G](b|#)*","\w+"\]$/)
  })

  it.each([
    ['not JSON', 'read-note'],
    ['no list', '{"mode":"read-note"}'],
    ['an unknown mode', '["play-song","C"]'],
    ['a note that is not one', '["read-note",60,"H","treble"]'],
    ['a key out of the piano', '["read-note",300,"C","treble"]'],
    ['a field too many', '["key-degrees","G","x"]'],
    ['a field too few', '["key-degrees"]'],
    ['an inversion the chord lacks', '["chord-card",null,"C","maj",3,"name"]'],
    ['a cadence the key lacks', '["cadence-card","C","phrygian","name"]'],
    ['a numeral that is not one', '["chord-role","C","Q",["Q"]]'],
    ['an open key', '["key-degrees","open"]'],
  ])('reads as nothing when it holds %s', (_case, asked) => {
    expect(questionOf(asked)).toBeNull()
  })
})
