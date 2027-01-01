import type { StaffStep } from '@piano/music'
import type { StepId } from '@/entities/step/@x/progress'
import type { PieceId } from '@/entities/piece/@x/progress'
import type { PlayedLoops } from './loops'
import type { SongPlay } from './songs'
import type { SkillId } from '@piano/music'
import type { ChordLessonKey, LessonKey } from './lessons'

export interface Answer {
  readonly correct: boolean
  readonly at: string
}

export interface QuizAnswer {
  readonly skill: SkillId
  readonly correct: boolean
}

export interface SavedAnswer {
  readonly asked: string
  readonly correct: boolean
  readonly ms: number
  readonly given?: string | readonly number[]
}

interface RunResult {
  readonly accuracy: number
  readonly streak: number
  readonly answered: number
  readonly averageMs: number
  readonly answers?: readonly SavedAnswer[]
}

export interface FinishedRun extends RunResult {
  readonly whole: boolean
}

export type PracticeRun = QuizRun | PlayedRun

export interface QuizRun extends RunResult {
  readonly kind: 'quiz'
  readonly id: string
  readonly key: RunKey
  readonly at: string
}

export type RunStep = 'clean' | 'slip' | 'pause'

export interface PlayedRun {
  readonly kind: 'played'
  readonly id: string
  readonly key: RunKey
  readonly title: string
  readonly href: string
  readonly tempo: number
  readonly steps: readonly RunStep[]
  readonly unplayed?: readonly number[]
  readonly missed?: readonly number[]
  readonly chords: readonly (readonly StaffStep[])[]
  readonly accuracy: number
  readonly rhythm?: PlayedRhythm
  readonly at: string
}

export interface PlayedRhythm {
  readonly notes: number
  readonly hit: number
  readonly missed: number
  readonly extra: number
  readonly offsetMs: number | null
}

export type PlayedResult = Omit<PlayedRun, 'kind' | 'id' | 'key' | 'at'>

export const HISTORY_KEPT = 200

export interface TrainerRecord {
  readonly runs: number
  readonly last: number
  readonly best: number
  readonly bestStreak: number
  readonly fastestClean: number
}

export type RunKey = `${string}:${string}`

export interface ProgressState {
  readonly learned: Readonly<Partial<Record<StepId, string>>>
  readonly practised: Readonly<Partial<Record<PieceId, string>>>
  readonly answers: Readonly<Partial<Record<SkillId, readonly Answer[]>>>
  readonly trainers: Readonly<Partial<Record<RunKey, TrainerRecord>>>
  readonly days: readonly string[]
  readonly lessons: Readonly<Partial<Record<LessonKey, string>>>
  readonly holds: Readonly<Partial<Record<ChordLessonKey, number>>>
  readonly read: Readonly<Partial<Record<StepId, readonly number[]>>>
  readonly tempos: Readonly<Partial<Record<string, number>>>
  readonly seconds: Readonly<Partial<Record<string, number>>>
  readonly keys: Readonly<Partial<Record<string, string>>>
  readonly earned: Readonly<Partial<Record<string, string>>>
  readonly firsts: Readonly<Partial<Record<FirstId, string>>>
  readonly bestTake: number
  readonly exercised: Readonly<Partial<Record<string, string>>>
  readonly history: readonly PracticeRun[]
  readonly songs: Readonly<Partial<Record<PieceId, SongPlay>>>
  readonly loops: PlayedLoops
}

export const FIRSTS = ['published', 'midi'] as const
export type FirstId = (typeof FIRSTS)[number]

export const EMPTY_PROGRESS: ProgressState = {
  learned: {},
  practised: {},
  answers: {},
  trainers: {},
  days: [],
  lessons: {},
  holds: {},
  read: {},
  tempos: {},
  seconds: {},
  keys: {},
  earned: {},
  firsts: {},
  bestTake: 0,
  exercised: {},
  history: [],
  songs: {},
  loops: {},
}
