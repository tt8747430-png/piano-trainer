import type { StaffStep } from '@piano/music'
import { isOneOf } from '@piano/ui/lib'
import type { StoreApi } from 'zustand/vanilla'
import { isStepId, type StepId } from '@/entities/step/@x/progress'
import { isSkillId, type SkillId } from '@piano/music'
import {
  createSavedStore,
  isCount,
  isRecord,
  savedObject,
  unionById,
  type SavingOptions,
} from '@/shared/lib'
import { TEMPO_RANGE } from '@/shared/lib/schedule'
import { keptAnswers, runAnswers } from './answers'
import { DAYS_KEPT, keptDays } from './days'
import {
  CHORD_HOLDS,
  isChordLessonKey,
  isLessonKey,
  keptHolds,
  keptLessons,
  type ChordLessonKey,
  type LessonKey,
} from './lessons'
import { latestEvidence } from './mastery'
import {
  EMPTY_PROGRESS,
  FIRSTS,
  HISTORY_KEPT,
  type Answer,
  type PlayedRhythm,
  type PlayedRun,
  type PracticeRun,
  type QuizRun,
  type RunStep,
  type FirstId,
  type ProgressState,
  type RunKey,
  type TrainerRecord,
} from './types'
import { LOOPED_SONGS_KEPT, playedLoops } from './loops'
import { songPlay, SONGS_KEPT } from './songs'
import { PROGRESS_STEPS } from './steps'

export const PROGRESS_STORAGE_KEY = 'pt-progress'
export const PROGRESS_VERSION = 18

export type ProgressStore = StoreApi<ProgressState>

export const createProgressStore = (saving?: SavingOptions): ProgressStore =>
  createSavedStore(
    {
      key: PROGRESS_STORAGE_KEY,
      version: PROGRESS_VERSION,
      initial: EMPTY_PROGRESS,
      read: readProgress,
      steps: PROGRESS_STEPS,
      recover: { discardedBelow: 13, merge: mergeProgress },
    },
    saving,
  )

function mergeProgress(recovered: ProgressState, current: ProgressState): ProgressState {
  const records = Object.fromEntries(
    (
      [
        'learned',
        'practised',
        'answers',
        'trainers',
        'lessons',
        'holds',
        'read',
        'tempos',
        'seconds',
        'keys',
        'earned',
        'firsts',
        'exercised',
        'songs',
        'loops',
      ] as const
    ).map((field) => [field, { ...recovered[field], ...current[field] }]),
  )
  return readProgress({
    ...records,
    days: [...new Set([...recovered.days, ...current.days])].sort(),
    bestTake: Math.max(recovered.bestTake, current.bestTake),
    history: unionById(current.history, recovered.history, (run) => run.id),
  })
}

const isDate = (value: unknown): value is string =>
  typeof value === 'string' && !Number.isNaN(Date.parse(value))

const isAnswer = (value: unknown): value is Answer =>
  isRecord(value) && typeof value.correct === 'boolean' && isDate(value.at)

function kept<K extends string, V>(
  saved: unknown,
  isKey: (key: string) => key is K,
  read: (value: unknown) => V | undefined,
): Partial<Record<K, V>> {
  const result: Partial<Record<K, V>> = {}
  if (!isRecord(saved)) return result
  for (const [key, value] of Object.entries(saved)) {
    if (!isKey(key)) continue
    const valid = read(value)
    if (valid !== undefined) result[key] = valid
  }
  return result
}

const isPieceKey = (key: string): key is string => key !== ''

const isLessonStep = (key: string): key is StepId =>
  isStepId(key) && (key.startsWith('lesson:') || key.startsWith('course:'))

function sectionsRead(value: unknown): readonly number[] | undefined {
  if (!Array.isArray(value)) return undefined
  const places = [...new Set(value.filter(isCount))].sort((a, b) => a - b)
  return places.length > 0 ? places : undefined
}
const dateOrNothing = (value: unknown) => (isDate(value) ? value : undefined)

function evidenceOrNothing(value: unknown): readonly Answer[] | undefined {
  if (!Array.isArray(value)) return undefined
  const answers = value.filter(isAnswer)
  return answers.length > 0 ? latestEvidence(answers) : undefined
}

const isRunKey = (key: string): key is RunKey => /^[a-z][a-z0-9-]*(:[a-z0-9-]+){1,2}$/.test(key)

const isTempoKey = (key: string): key is string =>
  /^[a-z][a-z0-9-]*(:[0-9]+)?:[A-G](#|b)?m?$/.test(key)

const isTempo = (value: unknown): value is number =>
  isCount(value) && value >= TEMPO_RANGE.min && value <= TEMPO_RANGE.max

const isPercent = (value: unknown): value is number => isCount(value) && value <= 100

const isDayKey = (key: string): key is string => /^\d{4}-\d{2}-\d{2}$/.test(key)

const isDaySeconds = (value: unknown): value is number => isCount(value) && value <= 86_400

const isExerciseKey = (key: string): key is string => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(key)
const isKeyName = (key: string): key is string => /^[A-G](#|b)?m?$/.test(key)

const isEarnedKey = (key: string): key is string => /^[a-z][a-z-]*(:[1-4])?$/.test(key)

const isFirst = isOneOf<FirstId>(FIRSTS)

function latestDays<V>(record: Partial<Record<string, V>>): Partial<Record<string, V>> {
  const days = Object.keys(record).sort().slice(-DAYS_KEPT)
  return Object.fromEntries(days.map((day) => [day, record[day]]))
}

function trainerRecord(value: unknown): TrainerRecord | undefined {
  const { runs, last, best, bestStreak, fastestClean } = savedObject<TrainerRecord>(value)
  if (!isCount(runs) || runs < 1 || !isPercent(last) || !isPercent(best) || !isCount(bestStreak))
    return undefined
  return { runs, last, best, bestStreak, fastestClean: isTempo(fastestClean) ? fastestClean : 0 }
}

export function readProgress(persisted: unknown): ProgressState {
  const saved = savedObject<ProgressState>(persisted)
  const lessons = keptLessons(kept<LessonKey, string>(saved.lessons, isLessonKey, dateOrNothing))
  return {
    learned: kept<StepId, string>(saved.learned, isStepId, dateOrNothing),
    practised: kept(saved.practised, isPieceKey, dateOrNothing),
    answers: kept<SkillId, readonly Answer[]>(saved.answers, isSkillId, evidenceOrNothing),
    trainers: kept(saved.trainers, isRunKey, trainerRecord),
    days: Array.isArray(saved.days) ? keptDays(saved.days) : [],
    lessons,
    read: kept<StepId, readonly number[]>(saved.read, isLessonStep, sectionsRead),
    tempos: kept(saved.tempos, isTempoKey, (value) => (isTempo(value) ? value : undefined)),
    holds: keptHolds(
      kept(
        saved.holds,
        (key): key is ChordLessonKey => isChordLessonKey(key) && lessons[key] === undefined,
        (value) => (isCount(value) && value > 0 && value < CHORD_HOLDS ? value : undefined),
      ),
    ),
    seconds: latestDays(
      kept(saved.seconds, isDayKey, (value) => (isDaySeconds(value) ? value : undefined)),
    ),
    keys: kept(saved.keys, isKeyName, (value) =>
      typeof value === 'string' && isDayKey(value) ? value : undefined,
    ),
    earned: kept(saved.earned, isEarnedKey, (value) =>
      typeof value === 'string' && isDayKey(value) ? value : undefined,
    ),
    firsts: kept(saved.firsts, isFirst, (value) =>
      typeof value === 'string' && isDayKey(value) ? value : undefined,
    ),
    bestTake:
      typeof saved.bestTake === 'number' && saved.bestTake >= 0 && saved.bestTake <= 100
        ? Math.round(saved.bestTake)
        : 0,
    exercised: kept(saved.exercised, isExerciseKey, (value) =>
      typeof value === 'string' && isDayKey(value) ? value : undefined,
    ),
    history: keptAnswers(
      (Array.isArray(saved.history) ? saved.history : [])
        .flatMap((value) => {
          const run = practiceRun(value)
          return run ? [run] : []
        })
        .toSorted((a, b) => b.at.localeCompare(a.at))
        .slice(0, HISTORY_KEPT),
    ),
    songs: Object.fromEntries(
      Object.entries(kept(saved.songs, isPieceKey, songPlay)).slice(-SONGS_KEPT),
    ),
    loops: Object.fromEntries(
      Object.entries(kept(saved.loops, isPieceKey, playedLoops)).slice(-LOOPED_SONGS_KEPT),
    ),
  }
}

function practiceRun(value: unknown): PracticeRun | undefined {
  const saved = savedObject<PracticeRun>(value)
  const { key, accuracy, at } = saved
  if (typeof key !== 'string' || !isRunKey(key) || !isPercent(accuracy)) return undefined
  if (typeof at !== 'string' || Number.isNaN(Date.parse(at))) return undefined
  const id = `${key}@${at}`
  if (saved.kind === 'played') {
    const { title, href, tempo, steps, unplayed, missed, chords, rhythm } =
      savedObject<PlayedRun>(value)
    if (typeof title !== 'string' || typeof href !== 'string' || !href.startsWith('/'))
      return undefined
    if (!isTempo(tempo) || !Array.isArray(steps) || steps.length < 1 || !steps.every(isRunStep))
      return undefined
    if (!Array.isArray(chords) || !chords.every(isStaffChord)) return undefined
    const timed = playedRhythm(rhythm)
    return {
      kind: 'played',
      id,
      key,
      title,
      href,
      tempo,
      steps,
      ...(Array.isArray(unplayed) && unplayed.every(isCount) ? { unplayed } : {}),
      ...(Array.isArray(missed) && missed.every(isCount) ? { missed } : {}),
      chords,
      accuracy,
      ...(timed ? { rhythm: timed } : {}),
      at,
    }
  }
  const { answered, streak, averageMs, answers } = savedObject<QuizRun>(value)
  if (!isCount(answered) || answered < 1 || !isCount(streak) || !isCount(averageMs))
    return undefined
  const kept = runAnswers(answers)
  return {
    kind: 'quiz',
    id,
    key,
    accuracy,
    answered,
    streak,
    averageMs,
    ...(kept ? { answers: kept } : {}),
    at,
  }
}

function playedRhythm(value: unknown): PlayedRhythm | undefined {
  if (!isRecord(value)) return undefined
  const { notes, hit, missed, extra, offsetMs } = value
  if (!isCount(notes) || !isCount(hit) || !isCount(missed) || !isCount(extra)) return undefined
  if (hit + missed > notes) return undefined
  if (offsetMs !== null && (typeof offsetMs !== 'number' || !Number.isFinite(offsetMs)))
    return undefined
  return { notes, hit, missed, extra, offsetMs: offsetMs === null ? null : Math.round(offsetMs) }
}

const isRunStep = (value: unknown): value is RunStep =>
  value === 'clean' || value === 'slip' || value === 'pause'

const isStaffChord = (value: unknown): value is readonly StaffStep[] =>
  Array.isArray(value) &&
  value.every((note: unknown) => {
    if (!isRecord(note)) return false
    const { step, accidental } = note
    return (
      Number.isInteger(step) &&
      typeof accidental === 'number' &&
      Number.isInteger(accidental) &&
      Math.abs(accidental) <= 3
    )
  })
