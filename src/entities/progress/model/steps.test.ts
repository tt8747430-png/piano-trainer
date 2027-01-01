import { describe, expect, it } from 'vitest'
import { createMemoryStorage } from '@/shared/lib'
import { createProgressStore, PROGRESS_STORAGE_KEY, PROGRESS_VERSION } from './store'
import { playedKey } from './run-key'
import {
  fastestCleanFromHistory,
  personalIdsPerKind,
  runsKeptByMusic,
  songBarsAsReached,
  songLastPlayedUnknown,
  songsWithoutPickup,
  temposKeptPerKey,
} from './steps'

const opened = (storage: Storage) => createProgressStore({ storage, otherTabs: new EventTarget() })

const savedAt = (version: number, state: unknown) => {
  const storage = createMemoryStorage()
  storage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({ state, version }))
  return storage
}

const PLAYED_AT = '2026-10-12T18:00:00.000Z'

const VERSION_1 = {
  learned: {},
  practised: { bz1: PLAYED_AT },
  answers: {},
  trainers: {},
  days: ['2026-10-12'],
}
const VERSION_2 = { ...VERSION_1, lessons: { 'bz1:bars:1-4': PLAYED_AT } }
const VERSION_3 = { ...VERSION_2, holds: {} }
const VERSION_4 = { ...VERSION_3, read: {} }
const VERSION_5 = {
  ...VERSION_4,
  tempos: { scale: 92, 'hanon:5': 80 },
  seconds: { '2026-10-12': 600 },
  keys: { G: '2026-10-12', Em: '2026-10-12' },
  earned: {},
  firsts: { midi: '2026-10-12' },
}
const VERSION_6 = { ...VERSION_5, tempos: { 'scale:G': 92 } }
const QUIZ_RUN = {
  key: 'intervals:1',
  accuracy: 80,
  answered: 10,
  streak: 4,
  averageMs: 1500,
  at: PLAYED_AT,
}
const VERSION_7 = { ...VERSION_6, history: [QUIZ_RUN] }
const VERSION_8 = {
  ...VERSION_7,
  songs: { bz1: { played: [0, 1, 2], at: 3, times: 2, seconds: 240 } },
}
const VERSION_9 = {
  ...VERSION_8,
  songs: { bz1: { played: [0, 1, 2], at: 3, times: 2, seconds: 240, bars: 16 } },
}
const VERSION_10 = {
  ...VERSION_9,
  songs: {
    bz1: { played: [0, 1, 2], at: 3, times: 2, seconds: 240, bars: 16, best: { both: 90 } },
  },
}
const VERSION_11 = {
  ...VERSION_10,
  songs: {
    bz1: {
      played: [0, 1, 2],
      at: 3,
      times: 2,
      seconds: 240,
      bars: 16,
      last: PLAYED_AT,
      best: { both: 90 },
    },
  },
}
const VERSION_12 = { ...VERSION_11, history: [{ ...QUIZ_RUN, kind: 'quiz' }] }
const VERSION_14 = {
  ...VERSION_12,
  songs: { bz1: { ...VERSION_11.songs.bz1, pickup: false } },
}

describe('the progress store’s steps', () => {
  it('keeps a tempo kept per exercise in each key practised, else in C', () => {
    expect(temposKeptPerKey(VERSION_5)).toMatchObject({
      tempos: { 'scale:G': 92, 'scale:Em': 92, 'hanon:5:G': 80, 'hanon:5:Em': 80 },
    })
    expect(temposKeptPerKey({ tempos: { scale: 92 } })).toEqual({ tempos: { 'scale:C': 92 } })
    expect(temposKeptPerKey(null)).toBeNull()
  })

  it('fills what a song’s play learned to keep later from what it holds', () => {
    const play = { played: [0, 5], at: 3, times: 1, seconds: 30 }
    expect(songBarsAsReached({ songs: { bz1: play } })).toEqual({
      songs: { bz1: { ...play, bars: 6 } },
    })
    expect(songLastPlayedUnknown({ songs: { bz1: play } })).toEqual({
      songs: { bz1: { ...play, last: '1970-01-01T00:00:00.000Z' } },
    })
    expect(songsWithoutPickup({ songs: { bz1: play } })).toEqual({
      songs: { bz1: { ...play, pickup: false } },
    })
    expect(songsWithoutPickup({ songs: 'odd' })).toEqual({ songs: 'odd' })
  })

  it.each([
    [1, VERSION_1],
    [2, VERSION_2],
    [3, VERSION_3],
    [4, VERSION_4],
    [5, VERSION_5],
    [6, VERSION_6],
    [7, VERSION_7],
  ])('reads a version-%i save forward', (version, saved) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(state.practised).toEqual({ bz1: PLAYED_AT })
    expect(state.days).toEqual(['2026-10-12'])
  })

  it.each([
    [5, VERSION_5],
    [6, VERSION_6],
  ])('keeps a version-%i save’s tempo in G', (version, saved) => {
    expect(opened(savedAt(version, saved)).getState().tempos['scale:G']).toBe(92)
  })

  it.each([
    [8, VERSION_8, 4],
    [9, VERSION_9, 16],
    [10, VERSION_10, 16],
    [11, VERSION_11, 16],
    [12, VERSION_12, 16],
    [14, VERSION_14, 16],
  ])('reads a version-%i save’s song play forward', (version, saved, bars) => {
    const state = opened(savedAt(version, saved)).getState()
    expect(state.songs.bz1).toMatchObject({ played: [0, 1, 2], at: 3, times: 2, bars })
    expect(state.songs.bz1?.pickup).toBe(false)
    expect(state.history.map((run) => run.kind)).toEqual(['quiz'])
  })

  it('reads a version-14 quiz run forward without its answers', () => {
    const [run] = opened(savedAt(14, VERSION_14)).getState().history
    expect(run).toMatchObject({ kind: 'quiz', key: 'intervals:1', answered: 10 })
    expect(run).not.toHaveProperty('answers')
  })

  it('reads a version-15 played run forward and keeps a rhythm run’s timing', () => {
    const played = {
      kind: 'played',
      key: 'play:song-bz1:abc',
      title: 'Bz',
      href: '/play/bz1',
      tempo: 80,
      steps: ['clean', 'slip'],
      chords: [],
      accuracy: 75,
      at: PLAYED_AT,
    }
    const rhythm = { notes: 8, hit: 6, missed: 1, extra: 2, offsetMs: -31 }
    const [old] = opened(savedAt(15, { ...VERSION_14, history: [played] })).getState().history
    expect(old).toMatchObject({ kind: 'played', accuracy: 75 })
    expect(old).not.toHaveProperty('rhythm')
    const [timed] = opened(
      savedAt(PROGRESS_VERSION, { ...VERSION_14, history: [{ ...played, missed: [1], rhythm }] }),
    ).getState().history
    expect(timed).toMatchObject({ missed: [1], rhythm })
    const [odd] = opened(
      savedAt(PROGRESS_VERSION, {
        ...VERSION_14,
        history: [{ ...played, rhythm: { ...rhythm, hit: 9 } }],
      }),
    ).getState().history
    expect(odd).not.toHaveProperty('rhythm')
  })

  it('merges a discarded save into the progress kept since, and renames it', () => {
    const discarded = JSON.stringify({ state: VERSION_12, version: 12 })
    const storage = savedAt(PROGRESS_VERSION, {
      practised: { bz2: '2026-12-01T10:00:00.000Z' },
      days: ['2026-12-01'],
      bestTake: 40,
    })
    storage.setItem(`${PROGRESS_STORAGE_KEY}.v12`, discarded)

    const store = opened(storage)
    const state = store.getState()

    expect(state.practised).toEqual({ bz1: PLAYED_AT, bz2: '2026-12-01T10:00:00.000Z' })
    expect(state.days).toEqual(['2026-10-12', '2026-12-01'])
    expect(state.songs.bz1?.bars).toBe(16)
    expect(state.bestTake).toBe(40)
    expect(storage.getItem(`${PROGRESS_STORAGE_KEY}.v12`)).toBeNull()
    expect(storage.getItem(`${PROGRESS_STORAGE_KEY}.v12.recovered`)).toBe(discarded)

    store.setState({ practised: {} })
    expect(opened(storage).getState().practised).toEqual({})
  })

  it('finds the fastest clean run of each setup in the history', () => {
    const run = { kind: 'played', key: 'play:a:1', accuracy: 100, steps: ['clean', 'clean'] }
    const record = { runs: 4, last: 100, best: 100, bestStreak: 0 }
    expect(
      fastestCleanFromHistory({
        trainers: { 'play:a:1': record, 'intervals:all': record },
        history: [
          { ...run, tempo: 72 },
          { ...run, tempo: 84 },
          { ...run, tempo: 96, steps: ['clean', 'pause'] },
          { ...run, tempo: 100, accuracy: 90 },
          { ...run, tempo: 120, key: 'play:b:1' },
        ],
      }),
    ).toMatchObject({
      trainers: { 'play:a:1': { fastestClean: 84 }, 'intervals:all': { fastestClean: 0 } },
    })
  })

  it('renames the learner’s own items by the field that holds each, a run’s hash kept', () => {
    const at = '2026-12-01T10:00:00.000Z'
    const played = { kind: 'played', title: 'Mine', tempo: 80, accuracy: 90, at }
    expect(
      personalIdsPerKind({
        learned: {
          'lesson:own-lesson-1': at,
          'course:own-course-2/own-lesson-3': at,
          'course:basics/first-steps': at,
          'piece:my-4': at,
          'piece:bz1': at,
        },
        read: { 'lesson:own-lesson-1': [0, 2] },
        practised: { 'my-4': at, bz1: at },
        songs: { 'my-4': { times: 2 } },
        lessons: { 'my-4:bars:1-4': at, 'bz1:chord:C': at },
        holds: { 'my-4:chord:G7': 1 },
        trainers: { 'play:my-4:k3x9': { runs: 1 }, 'intervals:2': { runs: 3 } },
        tempos: { 'hanon-1:C': 80 },
        history: [
          {
            ...played,
            key: 'play:my-4:k3x9',
            href: '/play/my-4?pattern=my-2&course=own-course-2&key=C',
          },
          { ...played, key: 'play:jam:z1', href: '/practice/accompaniment/patterns/my-2' },
          { ...played, key: 'play:jam:z2', href: '/practice/progressions/mine-5/edit' },
          { ...played, key: 'play:jam:z3', href: '/lessons/own-lesson-1' },
          { ...played, key: 'play:jam:z4', href: '/courses/own-course-2/own-lesson-3' },
          { kind: 'quiz', key: 'intervals:2', accuracy: 80, at },
        ],
        bestTake: 40,
      }),
    ).toEqual({
      learned: {
        'lesson:lesson-1': at,
        'course:course-2/lesson-3': at,
        'course:basics/first-steps': at,
        'piece:song-4': at,
        'piece:bz1': at,
      },
      read: { 'lesson:lesson-1': [0, 2] },
      practised: { 'song-4': at, bz1: at },
      songs: { 'song-4': { times: 2 } },
      lessons: { 'song-4:bars:1-4': at, 'bz1:chord:C': at },
      holds: { 'song-4:chord:G7': 1 },
      trainers: { 'play:song-4:k3x9': { runs: 1 }, 'intervals:2': { runs: 3 } },
      tempos: { 'hanon-1:C': 80 },
      history: [
        {
          ...played,
          key: 'play:song-4:k3x9',
          href: '/play/song-4?pattern=pattern-2&course=course-2&key=C',
        },
        { ...played, key: 'play:jam:z1', href: '/practice/accompaniment/patterns/pattern-2' },
        { ...played, key: 'play:jam:z2', href: '/practice/progressions/progression-5/edit' },
        { ...played, key: 'play:jam:z3', href: '/lessons/lesson-1' },
        { ...played, key: 'play:jam:z4', href: '/courses/course-2/lesson-3' },
        { kind: 'quiz', key: 'intervals:2', accuracy: 80, at },
      ],
      bestTake: 40,
    })
  })

  it('leaves a progress save it cannot read as it is', () => {
    expect(personalIdsPerKind('broken')).toBe('broken')
  })
})

it('joins the results of one run that an open panel had kept apart', () => {
  const record = { runs: 2, last: 90, best: 90, bestStreak: 0, fastestClean: 0 }
  const run = { kind: 'played', accuracy: 90 }
  const key = playedKey('/play/saints', 'mode=wait')
  const carried = runsKeptByMusic({
    history: [
      { ...run, key: 'play:saints:new', href: '/play/saints?mode=wait&panel=view' },
      { ...run, key: 'play:saints:old', href: '/play/saints?mode=wait' },
      { kind: 'quiz', key: 'intervals:1' },
    ],
    trainers: {
      'play:saints:old': { ...record, runs: 3, last: 70, best: 95, fastestClean: 60 },
      'play:saints:new': record,
      'intervals:1': record,
      'play:forgotten:1': record,
    },
  })
  expect(carried).toEqual({
    history: [
      { ...run, key, href: '/play/saints?mode=wait&panel=view' },
      { ...run, key, href: '/play/saints?mode=wait' },
      { kind: 'quiz', key: 'intervals:1' },
    ],
    trainers: {
      [key]: { ...record, runs: 5, best: 95, fastestClean: 60 },
      'intervals:1': record,
      'play:forgotten:1': record,
    },
  })
})
