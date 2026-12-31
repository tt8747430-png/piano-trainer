import { isOneOf } from '@piano/ui/lib'
import type { PieceId } from '@/entities/piece/@x/step'
import { CHORD_FAMILIES, SCALE_KINDS, type ChordFamily, type ScaleKind } from '@piano/music'

export const STAGES = ['beginner', 'intermediate', 'advanced', 'professional'] as const
export type Stage = (typeof STAGES)[number]
export const isStage = isOneOf(STAGES)

const STAGE_RANKS: Readonly<Record<Stage, 1 | 2 | 3 | 4>> = {
  beginner: 1,
  intermediate: 2,
  advanced: 3,
  professional: 4,
}
export const stageRank = (stage: Stage): 1 | 2 | 3 | 4 => STAGE_RANKS[stage]

export type Step =
  | { readonly kind: 'lesson'; readonly lessonId: string }
  | { readonly kind: 'course-lesson'; readonly courseId: string; readonly lessonId: string }
  | { readonly kind: 'piece'; readonly pieceId: PieceId }
  | { readonly kind: 'chords'; readonly family: ChordFamily }
  | { readonly kind: 'scale'; readonly scale: ScaleKind }

export type StepId =
  | `lesson:${string}`
  | `course:${string}/${string}`
  | `piece:${PieceId}`
  | `chords:${ChordFamily}`
  | `scale:${ScaleKind}`

export const pieceStepId = (id: PieceId): StepId => `piece:${id}`

export const lessonStepId = (id: string): StepId => `lesson:${id}`

export const courseLessonStepId = (courseId: string, lessonId: string): StepId =>
  `course:${courseId}/${lessonId}`

export function stepIdOf(step: Step): StepId {
  switch (step.kind) {
    case 'lesson':
      return lessonStepId(step.lessonId)
    case 'course-lesson':
      return courseLessonStepId(step.courseId, step.lessonId)
    case 'piece':
      return pieceStepId(step.pieceId)
    case 'chords':
      return `chords:${step.family}`
    case 'scale':
      return `scale:${step.scale}`
  }
}

const isChordFamily = isOneOf(CHORD_FAMILIES)
const isScaleKind = isOneOf(SCALE_KINDS)

export function stepOf(value: unknown): Step | undefined {
  if (typeof value !== 'string') return undefined
  const colon = value.indexOf(':')
  if (colon < 0) return undefined
  const kind = value.slice(0, colon)
  const name = value.slice(colon + 1)
  switch (kind) {
    case 'lesson':
      return name === '' ? undefined : { kind: 'lesson', lessonId: name }
    case 'course': {
      const [courseId = '', lessonId = '', ...rest] = name.split('/')
      return courseId === '' || lessonId === '' || rest.length > 0
        ? undefined
        : { kind: 'course-lesson', courseId, lessonId }
    }
    case 'piece':
      return name === '' ? undefined : { kind: 'piece', pieceId: name }
    case 'chords':
      return isChordFamily(name) ? { kind: 'chords', family: name } : undefined
    case 'scale':
      return isScaleKind(name) ? { kind: 'scale', scale: name } : undefined
    default:
      return undefined
  }
}

export const isStepId = (value: unknown): value is StepId => stepOf(value) !== undefined

export type StepKind = 'lesson' | 'chords' | 'scale' | 'study' | 'song'
