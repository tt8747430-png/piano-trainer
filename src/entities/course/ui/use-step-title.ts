import { useLocale } from '@piano/ui/lib'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { lessonPlace, useLessonsRepository } from '@/entities/lesson/@x/course'
import { entryTitles, useRepertoire } from '@/entities/piece/@x/course'
import type { Step, StepKind } from '@/entities/step/@x/course'
import { localText, useScaleKindName } from '@/shared/i18n'
import { courseLesson } from '../model/selectors'

export interface StepTitle {
  readonly primary: string
  readonly secondary?: string
  readonly kind: StepKind
}

export function useStepTitle(): (step: Step) => StepTitle {
  const { t } = useTranslation(['music', 'learn'])
  const nameScale = useScaleKindName()
  const locale = useLocale()
  const pieces = useRepertoire()
  const lessons = useLessonsRepository()
  return useCallback(
    (step) => {
      switch (step.kind) {
        case 'lesson': {
          const lesson = lessons.item(step.lessonId)
          const place = lessonPlace(step.lessonId)
          if (!lesson) return { primary: step.lessonId, kind: 'lesson' }
          return {
            primary: localText(lesson.title, locale),
            ...(place
              ? {
                  secondary: `${localText(place.journey.title, locale)} · ${localText(
                    place.chapter.title,
                    locale,
                  )}`,
                }
              : {}),
            kind: 'lesson',
          }
        }
        case 'course-lesson': {
          const place = courseLesson(step.courseId, step.lessonId)
          if (!place) return { primary: step.lessonId, kind: 'lesson' }
          return {
            primary: localText(place.lesson.title, locale),
            secondary: `${localText(place.course.title, locale)} · ${t('learn:place', {
              n: place.n,
              total: place.total,
            })}`,
            kind: 'lesson',
          }
        }
        case 'chords':
          return { primary: t(`music:family.${step.family}`), kind: 'chords' }
        case 'scale':
          return { primary: nameScale(step.scale), kind: 'scale' }
        case 'piece': {
          const piece = pieces.piece(step.pieceId)
          if (!piece) return { primary: step.pieceId, kind: 'song' }
          return { ...entryTitles(piece, locale), kind: piece.kind }
        }
      }
    },
    [t, locale, pieces, lessons, nameScale],
  )
}
