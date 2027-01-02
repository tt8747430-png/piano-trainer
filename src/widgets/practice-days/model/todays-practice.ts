import { localDay } from '@/shared/lib'
import { dateOfDay, scaleExercised, weakestSkills, type ProgressState } from '@/entities/progress'
import { CIRCLE_OF_FIFTHS, type Key, type SkillId } from '@piano/music'
import { PRACTICE_PAGES } from '@/shared/practice-pages'

const DAY_MS = 86_400_000

interface Practised {
  readonly done: boolean
}

interface TodaysPractice {
  readonly scale: Practised & { readonly key: Key }
  readonly weak: SkillId | undefined
  readonly reading: Practised
}

export const scaleKindOf = ({ minor }: Key) => (minor ? 'natural' : 'major')

export function scaleOfDay(day: string): Key {
  const date = dateOfDay(day)
  const count = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / DAY_MS)
  const place = CIRCLE_OF_FIFTHS[Math.floor(count / 2) % CIRCLE_OF_FIFTHS.length]
  if (!place) throw new RangeError(`No scale for the day ${day}`)
  return count % 2 === 0 ? place.major : place.minor
}

export function todaysPractice(
  { answers, history, exercised }: Pick<ProgressState, 'answers' | 'history' | 'exercised'>,
  today: string,
): TodaysPractice {
  const isToday = ({ at }: { readonly at: string }) => localDay(new Date(at)) === today
  const scale = scaleOfDay(today)
  return {
    scale: {
      key: scale,
      done: exercised[scaleExercised(scale.tonic, scaleKindOf(scale))] === today,
    },
    weak: weakestSkills(answers)[0]?.skill,
    reading: {
      done: history.some(
        (run) =>
          run.kind === 'played' &&
          run.href.startsWith(PRACTICE_PAGES.sightReading.to) &&
          isToday(run),
      ),
    },
  }
}
