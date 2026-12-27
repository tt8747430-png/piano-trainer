import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { useCourseEditing, type Course } from '@/entities/course'
import { localText } from '@/shared/i18n'

export function useCourseLine(course: Course): string {
  const { t } = useTranslation('learn')
  const locale = useLocale()
  const editable = useCourseEditing(course.id) !== undefined
  const line = localText(course.line, locale)
  if (!editable) return line
  return line === '' ? t('personal.yourCourse') : `${t('personal.yourCourse')} · ${line}`
}
