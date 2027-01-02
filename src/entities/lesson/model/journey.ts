import * as v from 'valibot'
import { STAGES, type Step } from '@/entities/step/@x/lesson'
import {
  chordFamily,
  filledText,
  list,
  parseRow,
  scaleKind,
  textFor,
  type Parsed,
} from '@/shared/lib/schema'

export type JourneyStep = Extract<Step, { readonly kind: 'lesson' | 'chords' | 'scale' }>

const journeyStep: v.GenericSchema<unknown, JourneyStep> = v.variant('kind', [
  v.strictObject({ kind: v.literal('lesson'), lessonId: filledText }),
  v.strictObject({ kind: v.literal('chords'), family: chordFamily }),
  v.strictObject({ kind: v.literal('scale'), scale: scaleKind }),
])

function journeySchemas(published: boolean) {
  const text = textFor(published)
  const chapter = v.strictObject({ id: filledText, title: text, steps: list(journeyStep) })
  const journey = v.strictObject({
    id: v.string(),
    stage: v.picklist(STAGES),
    title: text,
    goal: text,
    chapters: list(chapter),
  })
  return { chapter, journey }
}

const published = journeySchemas(true)
const drafted = journeySchemas(false)

export const journeySchema = published.journey

export type Chapter = v.InferOutput<typeof published.chapter>
export type Journey = v.InferOutput<typeof published.journey>

export const parseJourney = (id: string, body: unknown): Parsed<Journey> =>
  parseRow(published.journey, id, body)

export const parseJourneyDraft = (id: string, body: unknown): Parsed<Journey> =>
  parseRow(drafted.journey, id, body)

export const journeySteps = (journey: Journey): readonly JourneyStep[] =>
  journey.chapters.flatMap((chapter) => chapter.steps)
