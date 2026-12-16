import { keptContent } from '@/shared/api/content'
import { LESSONS } from '../content'
import { JOURNEYS } from '../content/journeys'
import { parseJourney, type Chapter, type Journey } from './journey'
import { parseLesson } from './lesson-schema'
import type { Lesson } from './types'

const BUNDLED_BY_ID: ReadonlyMap<string, Lesson> = new Map(
  LESSONS.map((lesson) => [lesson.id, lesson]),
)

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
      const ids = lessonIdsOf(journey)
      return journey.chapters.flatMap((chapter) =>
        chapter.steps.flatMap((step): [string, LessonPlace][] =>
          step.kind === 'lesson'
            ? [
                [
                  step.lessonId,
                  { journey, chapter, n: ids.indexOf(step.lessonId) + 1, total: ids.length },
                ],
              ]
            : [],
        ),
      )
    }),
  )

interface Catalog {
  readonly revision: number
  readonly lessons: ReadonlyMap<string, Lesson>
  readonly journeys: readonly Journey[]
  readonly journeyIndex: ReadonlyMap<string, Journey>
  readonly places: ReadonlyMap<string, LessonPlace>
}

let built: Catalog = {
  revision: -1,
  lessons: BUNDLED_BY_ID,
  journeys: JOURNEYS,
  journeyIndex: new Map(JOURNEYS.map((journey) => [journey.id, journey])),
  places: placesOf(JOURNEYS),
}

function catalog(): Catalog {
  const kept = keptContent()
  if (kept.revision === built.revision) return built
  const lessons = new Map(BUNDLED_BY_ID)
  const read = (id: string) => kept.read('lesson', id, (body) => parseLesson(id, body))
  for (const id of BUNDLED_BY_ID.keys()) {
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
  const journeys = JOURNEYS.map((journey): Journey => {
    const body = kept.read('journey', journey.id, (row) => parseJourney(journey.id, row))
    if (!body) return journey
    return {
      ...body,
      chapters: body.chapters.map((chapter) => ({
        ...chapter,
        steps: chapter.steps.filter((step) => step.kind !== 'lesson' || readable(step.lessonId)),
      })),
    }
  })
  built = {
    revision: kept.revision,
    lessons,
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

export const lessonPlace = (lessonId: string): LessonPlace | undefined =>
  catalog().places.get(lessonId)

export function nextLessonId(lessonId: string): string | undefined {
  const place = lessonPlace(lessonId)
  return place ? lessonIdsOf(place.journey)[place.n] : undefined
}
