import type { Locale } from '@piano/ui/lib'
import type { ContentPort } from '@/shared/api/content'
import {
  composeSources,
  createRepositoryContext,
  unchanging,
  type ItemRepository,
  type ItemSource,
} from '@/shared/lib'
import { catalogLessons } from './selectors'
import type { Lesson } from './types'

export interface LessonEditing {
  readonly rename: (id: string, name: string, locale: Locale) => boolean
  readonly duplicate: (
    id: string,
    copyOf: (name: string) => string,
    locale: Locale,
  ) => string | null
  readonly save: (lesson: Lesson) => boolean
  readonly keepBeside: (lesson: Lesson, mark: string) => boolean
  readonly remove: (id: string) => (() => void) | null
}

interface LessonMaking {
  readonly create: (name: string) => string | null
}

export type LessonSource = ItemSource<Lesson, LessonEditing, LessonMaking>
export type Lessons = ItemRepository<Lesson, LessonEditing, LessonMaking>

export const catalogLessonSource = (content: ContentPort): LessonSource => ({
  items: catalogLessons,
  subscribe: unchanging,
  ready: (id) => content.ensure('lesson', id),
})

export const composeLessons = (sources: readonly LessonSource[]): Lessons => composeSources(sources)

const context = createRepositoryContext<Lesson, LessonEditing, LessonMaking>('Lessons')

export const LessonsProvider = context.Provider
export const useLessonsRepository = context.useRepository
export const useLessons = context.useItems
export const useEditableLessons = context.useEditableItems
export const useLesson = context.useItem
export const useLessonEditing = context.useEditing
export const useLessonMaking = context.useMaking
