import { isRecord } from '@/shared/lib'
import { isStage, type Stage, type Step } from '@/entities/step/@x/lesson'
import { isLocalText, type LocalText } from '@/shared/i18n'
import { CHORD_FAMILIES, SCALE_KINDS } from '@/shared/lib/music'

export type JourneyStep = Extract<Step, { readonly kind: 'lesson' | 'chords' | 'scale' }>

export interface Chapter {
  readonly id: string
  readonly title: LocalText
  readonly steps: readonly JourneyStep[]
}

export interface Journey {
  readonly id: string
  readonly stage: Stage
  readonly title: LocalText
  readonly goal: LocalText
  readonly chapters: readonly Chapter[]
}

const isId = (value: unknown): value is string => typeof value === 'string' && value.trim() !== ''

function isJourneyStep(value: unknown): value is JourneyStep {
  if (!isRecord(value)) return false
  const step = value
  switch (step.kind) {
    case 'lesson':
      return isId(step.lessonId)
    case 'chords':
      return CHORD_FAMILIES.some((family) => family === step.family)
    case 'scale':
      return SCALE_KINDS.some((scale) => scale === step.scale)
    default:
      return false
  }
}

function isChapter(value: unknown): value is Chapter {
  if (!isRecord(value)) return false
  const chapter = value
  return (
    isId(chapter.id) &&
    isLocalText(chapter.title) &&
    Array.isArray(chapter.steps) &&
    chapter.steps.every(isJourneyStep)
  )
}

export function updatesJourney(id: string, body: unknown): body is Journey {
  if (!isRecord(body)) return false
  const journey = body
  return (
    journey.id === id &&
    isStage(journey.stage) &&
    isLocalText(journey.title) &&
    isLocalText(journey.goal) &&
    Array.isArray(journey.chapters) &&
    journey.chapters.every(isChapter)
  )
}
