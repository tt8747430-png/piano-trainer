import { describe, expect, it } from 'vitest'
import { midi, note } from '@piano/music'
import { keySignatureQuestion } from './draw'
import { roundReducer, startRound, type Question, type RoundEvent } from './round-machine'
import { isWhole, runAnswered, runSummary, savedAnswers, startRun, stopRun } from './run'
import { questionOf, savedOf } from './saved-question'

const READ_C: Question = {
  mode: 'read-note',
  key: midi(60),
  spelled: note('C'),
  clef: 'treble',
}
const G_MAJOR = keySignatureQuestion({ tonic: note('G'), minor: false }, 'count', ['0', '1♯'])

const answered = (question: Question, event: RoundEvent) =>
  roundReducer(startRound(question), event)

describe('a run’s answers', () => {
  it('keep what the learner gave, and how long it took', () => {
    let run = startRun(10, 1000)
    run = runAnswered(run, answered(READ_C, { type: 'pressKey', midi: midi(62) }), 2500.4)
    run = runAnswered(
      { ...run, shownAt: 3000 },
      answered(G_MAJOR, { type: 'choose', option: '1♯' }),
      3800,
    )
    run = runAnswered({ ...run, shownAt: 4000 }, answered(READ_C, { type: 'reveal' }), 4100)

    expect(savedAnswers(run)).toEqual([
      { asked: savedOf(READ_C), correct: false, ms: 1500, given: [62] },
      { asked: savedOf(G_MAJOR), correct: true, ms: 800, given: '1♯' },
      { asked: savedOf(READ_C), correct: false, ms: 100 },
    ])
    expect(savedAnswers(run).map((each) => questionOf(each.asked))).toEqual([
      READ_C,
      G_MAJOR,
      READ_C,
    ])
  })

  it('count only a round that is answered', () => {
    const run = startRun(10, 0)
    expect(runAnswered(run, startRound(READ_C), 10)).toBe(run)
  })
})

it('calls a long run with one mistake 99 %, never perfect', () => {
  const right = answered(READ_C, { type: 'pressKey', midi: midi(60) })
  const wrong = answered(READ_C, { type: 'pressKey', midi: midi(62) })
  const run = Array.from({ length: 250 }).reduce<ReturnType<typeof startRun>>(
    (going, _, at) => runAnswered(going, at === 3 ? wrong : right, at),
    startRun(Infinity, 0),
  )
  expect(runSummary(run).accuracy).toBe(99)
})

describe('a whole run', () => {
  const after = (rounds: number, count: number) =>
    Array.from({ length: count }).reduce<ReturnType<typeof startRun>>(
      (run) => runAnswered(run, answered(READ_C, { type: 'pressKey', midi: midi(60) }), 0),
      startRun(rounds, 0),
    )

  it('has answered every round it set out to', () => {
    expect(isWhole(after(10, 10))).toBe(true)
    expect(isWhole(stopRun(after(10, 1)))).toBe(false)
  })

  it('has at least ten answers when it has no end', () => {
    expect(isWhole(stopRun(after(0, 10)))).toBe(true)
    expect(isWhole(stopRun(after(0, 9)))).toBe(false)
  })
})
