import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { ANSWERS_KEPT, ANSWERS_KEPT_PER_RUN, keptAnswers, missedAnswers } from './answers'
import { withPlayedRun, withRun } from './changes'
import { createProgressStore, PROGRESS_STORAGE_KEY, PROGRESS_VERSION } from './store'
import {
  EMPTY_PROGRESS,
  type PracticeRun,
  type QuizRun,
  type RunKey,
  type SavedAnswer,
} from './types'

const answer = (asked: string, correct: boolean, given?: string): SavedAnswer => ({
  asked,
  correct,
  ms: 1200,
  ...(given === undefined ? {} : { given }),
})

const quizRun = (
  at: string,
  answers?: readonly SavedAnswer[],
  key: RunKey = 'intervals:1',
): QuizRun => ({
  kind: 'quiz',
  id: `${key}@${at}`,
  key,
  at,
  accuracy: 50,
  streak: 1,
  answered: answers?.length ?? 4,
  averageMs: 1200,
  ...(answers ? { answers } : {}),
})

const RESULT = { accuracy: 50, streak: 1, answered: 2, averageMs: 1200, whole: true }

describe('a quiz run’s answers', () => {
  it('are kept with the run, the latest ones only', () => {
    const answers = Array.from({ length: ANSWERS_KEPT_PER_RUN + 5 }, (_, n) =>
      answer(`q${n}`, n % 2 === 0),
    )
    const state = withRun(
      EMPTY_PROGRESS,
      'intervals:1',
      { ...RESULT, answers },
      new Date('2026-12-19T10:00:00.000Z'),
    )
    const [run] = state.history
    expect(run?.kind === 'quiz' && run.answers).toEqual(answers.slice(5))
  })

  it('are left out of a run that has none', () => {
    const state = withRun(EMPTY_PROGRESS, 'intervals:1', RESULT, new Date())
    expect(state.history[0]).not.toHaveProperty('answers')
  })

  it('are dropped from the oldest runs once the history holds too many', () => {
    const full = Array.from({ length: ANSWERS_KEPT_PER_RUN }, (_, n) => answer(`q${n}`, true))
    const runs = Array.from({ length: ANSWERS_KEPT / ANSWERS_KEPT_PER_RUN + 2 }, (_, n) =>
      quizRun(`2026-12-${String(19 - n).padStart(2, '0')}T10:00:00.000Z`, full),
    )
    const kept = keptAnswers(runs)
    const withAnswers = kept.filter((run) => run.kind === 'quiz' && run.answers)
    expect(withAnswers).toEqual(runs.slice(0, ANSWERS_KEPT / ANSWERS_KEPT_PER_RUN))
    expect(kept.at(-1)).not.toHaveProperty('answers')
  })

  it('are read back from a save, the unreadable ones left out', () => {
    const storage = createMemoryStorage()
    const at = '2026-12-19T10:00:00.000Z'
    const saved = {
      kind: 'quiz',
      key: 'intervals:1',
      at,
      accuracy: 50,
      streak: 1,
      answered: 3,
      averageMs: 1200,
      answers: [
        { asked: '["read-note",60,"C","treble"]', correct: false, ms: 900, given: [62] },
        { asked: '["key-signature","G","count",["0","1♯"]]', correct: true, ms: 800, given: '1♯' },
        { asked: '', correct: true, ms: 10 },
        { asked: 'x', correct: 'yes', ms: 10 },
        { asked: 'x', correct: true, ms: -1 },
        { asked: 'x', correct: true, ms: 10, given: [200] },
      ],
    }
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ state: { history: [saved] }, version: PROGRESS_VERSION }),
    )
    const [run] = createProgressStore({ storage, otherTabs: new EventTarget() }).getState().history
    expect(run?.kind === 'quiz' && run.answers).toEqual(saved.answers.slice(0, 2))
  })
})

describe('missedAnswers', () => {
  const played: PracticeRun = {
    kind: 'played',
    id: 'play:bz1:a@2026-12-19T12:00:00.000Z',
    key: 'play:bz1:a',
    title: 'Song',
    href: '/play/bz1',
    tempo: 80,
    steps: ['clean'],
    chords: [[]],
    accuracy: 90,
    at: '2026-12-19T12:00:00.000Z',
  }
  const older = quizRun('2026-12-18T10:00:00.000Z', [
    answer('a', false, 'x'),
    answer('b', false),
    answer('c', false),
  ])
  const newer = quizRun('2026-12-19T10:00:00.000Z', [
    answer('c', true),
    answer('d', false),
    answer('a', false, 'y'),
  ])
  const chords = quizRun('2026-12-19T11:00:00.000Z', [answer('e', false)], 'chords:1')

  it('gives the latest misses first, each question once', () => {
    expect(missedAnswers([older, played, newer]).map((each) => each.asked)).toEqual(['a', 'd', 'b'])
    expect(missedAnswers([newer, older])[0]).toEqual(answer('a', false, 'y'))
  })

  it('leaves out a question answered right since', () => {
    expect(missedAnswers([older, newer]).map((each) => each.asked)).not.toContain('c')
  })

  it('keeps to one trainer’s runs when given its key', () => {
    expect(missedAnswers([older, chords, newer], 'chords:1').map((each) => each.asked)).toEqual([
      'e',
    ])
    expect(missedAnswers([older, chords, newer]).map((each) => each.asked)[0]).toBe('e')
  })

  it('gives nothing for runs kept without answers', () => {
    expect(missedAnswers([quizRun('2026-12-19T10:00:00.000Z')])).toEqual([])
  })
})

describe('a played run’s best', () => {
  const RUN = { title: 'Song', href: '/play/song', tempo: 80, steps: [], chords: [], accuracy: 100 }

  it.each([
    ['the whole song', undefined, 100],
    ['a few of its bars', [0, 1], 0],
  ])('after %s', (_, unplayed, best) => {
    const run = unplayed ? { ...RUN, unplayed } : RUN
    const { trainers } = withPlayedRun(EMPTY_PROGRESS, 'play:song:1', run, new Date())
    expect(trainers['play:song:1']).toMatchObject({ runs: 1, last: 100, best })
  })
})

describe('a trainer’s best', () => {
  const ran = (whole: boolean, accuracy: number, before = EMPTY_PROGRESS) =>
    withRun(before, 'intervals:1', { ...RESULT, whole, accuracy }, new Date())

  it('is raised by a whole run', () => {
    expect(ran(true, 80, ran(true, 60)).trainers['intervals:1']?.best).toBe(80)
  })

  it('is read back as it was, though the last run ended early with more right', () => {
    const storage = createMemoryStorage()
    const { trainers } = ran(false, 100, ran(true, 60))
    storage.setItem(
      PROGRESS_STORAGE_KEY,
      JSON.stringify({ state: { trainers }, version: PROGRESS_VERSION }),
    )
    const store = createProgressStore({ storage, otherTabs: new EventTarget() })
    expect(store.getState().trainers['intervals:1']?.best).toBe(60)
  })

  it('is left alone by a review or a run ended early, which still count as runs', () => {
    expect(ran(false, 100, ran(true, 60)).trainers['intervals:1']).toMatchObject({
      runs: 2,
      last: 100,
      best: 60,
    })
  })
})
