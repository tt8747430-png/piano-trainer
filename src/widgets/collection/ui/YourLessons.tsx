import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useEditableCourses } from '@/entities/course'
import { useEditableLessons, writtenLesson } from '@/entities/lesson'
import { selectLearned, useProgress, isLearned } from '@/entities/progress'
import { lessonStepId } from '@/entities/step'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, Row } from '@piano/ui'
import { ItemPicture, PAGE_TILES } from '@piano/ui/music'

export function YourLessons() {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const fold = useFold('learn.personal')
  const lessons = useEditableLessons()
  const courses = useEditableCourses()
  const learned = useProgress(selectLearned)
  const inCourses = new Set(courses.flatMap((course) => course.lessons.map((lesson) => lesson.id)))
  const loose = lessons.filter((lesson) => !inCourses.has(lesson.id))
  if (loose.length === 0) return null
  return (
    <Group
      level="section"
      surface="columns"
      list
      title={t('personal.lessons')}
      fold={fold}
      className="min-w-0"
    >
      {loose.map((lesson) => (
        <li key={lesson.id}>
          <Row
            as="link"
            size="place"
            lead={
              isLearned(learned, lessonStepId(lesson.id)) ? (
                <>
                  <ItemPicture picture={{ kind: 'icon', icon: Check, paint: 'grass' }} size="row" />
                  <span className="sr-only">{t('done')}</span>
                </>
              ) : (
                <ItemPicture picture={{ kind: 'icon', ...PAGE_TILES.lesson }} size="row" />
              )
            }
            title={localText(lesson.title, locale)}
            detail={t('personal.sectionCount', { count: writtenLesson(lesson).sections.length })}
            render={<Link to="/lessons/$lessonId" params={{ lessonId: lesson.id }} />}
          />
        </li>
      ))}
    </Group>
  )
}
