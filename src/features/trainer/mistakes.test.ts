import { describe, expect, it } from 'vitest'
import type { QuizRun, RunKey, SavedAnswer } from '@/entities/progress'
import { midi, type SpelledNote } from '@/shared/lib/music'
import { intervalQuestion, keySignatureQuestion } from './draw'
import { answeredOf, givenNotes, mistakesOf } from './mistakes'
import type { Question } from './round-machine'
import { savedOf } from './saved-question'

const C: SpelledNote = { letter: 'C', accidental: 0 }
const E_FLAT: SpelledNote = { letter: 'E', accidental: -1 }

const reading = (key: number, spelled: SpelledNote): Question => ({
  mode: 'read-note',
  key: midi(key),
  spelled,
  clef: 'treble',
})

const middleC = reading(60, C)
const eFlat = reading(63, E_FLAT)
const third = {
  mode: 'build-interval',
  ...intervalQuestion('m3', midi(60), C, 'up'),
} as const satisfies Question

const answer = (question: Question, correct: boolean, given?: readonly number[]): SavedAnswer => ({
  asked: savedOf(question),
  correct,
  ms: 1500,
  ...(given ? { given } : {}),
})

const run = (
  at: string,
  answers: readonly SavedAnswer[],
  key: RunKey = 'reading-notes:1',
): QuizRun => ({
  kind: 'quiz',
  id: `${key}@${at}`,
  key,
  at,
  accuracy: 50,
  streak: 1,
  answered: answers.length,
  averageMs: 1500,
  answers,
})

describe('Practise mistakes', () => {
  it('asks the trainer’s recent misses again, newest first, each once', () => {
    const runs = [
      run('2026-12-18T10:00:00Z', [answer(middleC, false), answer(eFlat, false)]),
      run('2026-12-19T10:00:00Z', [answer(middleC, false)]),
      run('2026-12-19T11:00:00Z', [answer(third, false)], 'intervals:entry:1'),
    ]
    expect(mistakesOf(runs, 'reading-notes:1')).toEqual([middleC, eFlat])
  })

  it('leaves out a question answered right since its last miss', () => {
    const runs = [
      run('2026-12-18T10:00:00Z', [answer(middleC, false), answer(eFlat, false)]),
      run('2026-12-19T10:00:00Z', [answer(middleC, true)]),
    ]
    expect(mistakesOf(runs, 'reading-notes:1')).toEqual([eFlat])
  })

  it('counts a question once whatever options were drawn for it', () => {
    const asked = (options: readonly string[]) =>
      keySignatureQuestion({ tonic: C, minor: false }, 'count', options)
    const runs = [
      run('2026-12-18T10:00:00Z', [answer(asked(['0', '1♯', '1♭', '2♯']), false)]),
      run('2026-12-19T10:00:00Z', [answer(asked(['2♭', '0', '3♯', '1♯']), true)]),
    ]
    expect(mistakesOf(runs, 'reading-notes:1')).toEqual([])
  })

  it('has nothing to ask when the runs kept only their totals', () => {
    const { answers: _none, ...totals } = run('2026-12-18T10:00:00Z', [])
    expect(mistakesOf([totals], 'reading-notes:1')).toEqual([])
  })
})

describe('a saved answer, read back', () => {
  it('gives the question, the verdict, the time and the keys pressed', () => {
    expect(answeredOf(answer(middleC, false, [62]))).toEqual({
      question: middleC,
      correct: false,
      ms: 1500,
      given: [62],
    })
  })

  it('keeps an option chosen as written, and skips a question it cannot read', () => {
    expect(answeredOf({ asked: savedOf(eFlat), correct: true, ms: 900, given: 'E♭' })).toEqual({
      question: eFlat,
      correct: true,
      ms: 900,
      given: 'E♭',
    })
    expect(answeredOf({ asked: '["no-such-mode"]', correct: true, ms: 900 })).toBeNull()
  })
})

describe('the notes given', () => {
  it('are spelled as the question spells them, other keys with sharps', () => {
    expect(givenNotes(third, [midi(63), midi(66)])).toEqual([
      E_FLAT,
      { letter: 'F', accidental: 1 },
    ])
  })
})
