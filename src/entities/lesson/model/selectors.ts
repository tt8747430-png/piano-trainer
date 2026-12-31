import { STAGES, stepIdOf, type StepId } from '@/entities/step/@x/lesson'
import { bundledContent, keptContent } from '@/shared/api/content'
import { parseJourney, type Chapter, type Journey } from './journey'
import { parseLesson } from './lesson-schema'
import type { Lesson } from './types'

export interface LessonPlace {
  readonly journey: Journey
  readonly chapter: Chapter
  readonly n: number
  readonly total: number
}

const lessonIdsOf = (journey: Journey): string[] =>
  journey.chapters.flatMap((chapter) =>
    chapter.steps.flatMap((step) => (step.kind === 'lesson' ? [step.lessonId] : [])),
  )

const placesOf = (journeys: readonly Journey[]): ReadonlyMap<string, LessonPlace> =>
  new Map(
    journeys.flatMap((journey) => {
      const steps = journey.chapters.flatMap((chapter) => chapter.steps)
      return journey.chapters.flatMap((chapter) =>
        chapter.steps.flatMap((step): [string, LessonPlace][] =>
          step.kind === 'lesson'
            ? [
                [
                  step.lessonId,
                  { journey, chapter, n: steps.indexOf(step) + 1, total: steps.length },
                ],
              ]
            : [],
        ),
      )
    }),
  )

const byStage = (a: Journey, b: Journey) =>
  STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage) || a.id.localeCompare(b.id)

const BUNDLED_LESSON_IDS: readonly string[] = bundledContent()
  .ids('lesson')
  .filter((id) => !id.includes('/'))

export const isBundledLesson = (id: string): boolean => BUNDLED_LESSON_IDS.includes(id)

interface Catalog {
  readonly revision: number
  readonly bundled: ReturnType<typeof bundledContent>
  readonly lessons: ReadonlyMap<string, Lesson>
  readonly list: readonly Lesson[]
  readonly journeys: readonly Journey[]
  readonly journeyIndex: ReadonlyMap<string, Journey>
  readonly places: ReadonlyMap<string, LessonPlace>
}

let built: Catalog | undefined

function catalog(): Catalog {
  const kept = keptContent()
  const bundled = bundledContent()
  if (built?.revision === kept.revision && built.bundled === bundled) return built
  const read = (id: string) => {
    const parse = (body: unknown) => parseLesson(id, body)
    return kept.read('lesson', id, parse) ?? bundled.read('lesson', id, parse)
  }
  const lessons = new Map<string, Lesson>()
  for (const id of BUNDLED_LESSON_IDS) {
    const lesson = read(id)
    if (lesson) lessons.set(id, lesson)
  }
  const readable = (id: string) => {
    if (lessons.has(id)) return true
    const lesson = read(id)
    if (!lesson) return false
    lessons.set(id, lesson)
    return true
  }
  const journeys = bundled
    .ids('journey')
    .flatMap((id): Journey[] => {
      const parse = (body: unknown) => parseJourney(id, body)
      const journey = kept.read('journey', id, parse) ?? bundled.read('journey', id, parse)
      if (!journey) return []
      return [
        {
          ...journey,
          chapters: journey.chapters.map((chapter) => ({
            ...chapter,
            steps: chapter.steps.filter(
              (step) => step.kind !== 'lesson' || readable(step.lessonId),
            ),
          })),
        },
      ]
    })
    .sort(byStage)
  built = {
    revision: kept.revision,
    bundled,
    lessons,
    list: [...lessons.values()],
    journeys,
    journeyIndex: new Map(journeys.map((journey) => [journey.id, journey])),
    places: placesOf(journeys),
  }
  return built
}

export const lessonById = (id: string): Lesson | undefined => catalog().lessons.get(id)

export const allJourneys = (): readonly Journey[] => catalog().journeys

export const journeyById = (id: string): Journey | undefined => catalog().journeyIndex.get(id)

export const lessonIds = (): readonly string[] => [...catalog().lessons.keys()]

export const catalogLessons = (): readonly Lesson[] => catalog().list

export const bundledLessons = (): readonly Lesson[] =>
  BUNDLED_LESSON_IDS.flatMap((id) => lessonById(id) ?? [])

export const lessonPlace = (lessonId: string): LessonPlace | undefined =>
  catalog().places.get(lessonId)

export const levelOfStep = (id: StepId): Journey | undefined =>
  catalog().journeys.find((journey) =>
    journey.chapters.some((chapter) => chapter.steps.some((step) => stepIdOf(step) === id)),
  )

export function nextLessonId(lessonId: string): string | undefined {
  const place = lessonPlace(lessonId)
  if (!place) return undefined
  const ids = lessonIdsOf(place.journey)
  return ids[ids.indexOf(lessonId) + 1]
}
