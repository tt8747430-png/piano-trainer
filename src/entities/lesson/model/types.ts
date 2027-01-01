import type { Lesson, LessonBlock } from './lesson-schema'

export type {
  About,
  Lesson,
  LessonAnswer,
  LessonBlock,
  LessonLink,
  LessonSection,
  LessonVariant,
  VariantExample,
} from './lesson-schema'

export type LessonProgression = Pick<
  Extract<LessonBlock, { readonly kind: 'progression' }>,
  'numerals' | 'key' | 'size'
>

export const blankLesson = (id: string): Lesson => ({
  id,
  title: { en: '', ru: '' },
  summary: { en: '', ru: '' },
  sections: [{ heading: { en: '', ru: '' }, blocks: [] }],
})
