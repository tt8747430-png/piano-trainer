import { useNavigate } from '@tanstack/react-router'
import { Copy, Library, Settings, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useCoursesRepository } from '@/entities/course'
import { useLessonsRepository } from '@/entities/lesson'
import { useDeleteItems } from '../model/delete-items'
import { useLocale } from '@/shared/i18n'
import { OPEN_SETTINGS } from '@/shared/lib'
import { LessonIcon, say, sayUndo, type MenuAction } from '@/shared/ui'

type LearnItem =
  | { readonly kind: 'lesson'; readonly id: string }
  | { readonly kind: 'course'; readonly id: string }

export function useItemRowActions(thing: LearnItem, title: string): readonly MenuAction[] {
  const { t } = useTranslation(['learn', 'common'])
  const navigate = useNavigate()
  const locale = useLocale()
  const lessons = useLessonsRepository()
  const courses = useCoursesRepository()
  const deleteItems = useDeleteItems()
  return [
    {
      key: 'open',
      label: t('personal.open'),
      icon: thing.kind === 'lesson' ? LessonIcon : Library,
      onSelect: () =>
        void (thing.kind === 'lesson'
          ? navigate({ to: '/lessons/$lessonId', params: { lessonId: thing.id } })
          : navigate({ to: '/courses/$courseId', params: { courseId: thing.id } })),
    },
    {
      key: 'duplicate',
      label: t('common:item.duplicate'),
      icon: Copy,
      onSelect: () => {
        const name = t('common:item.copyName', { name: title })
        const copy =
          thing.kind === 'lesson'
            ? lessons.editing(thing.id)?.duplicate(thing.id, name, locale)
            : courses.editing(thing.id)?.duplicate(thing.id, name, locale)
        if (copy) say(t('common:item.duplicated'))
      },
    },
    {
      key: 'settings',
      label: t('personal.settings'),
      icon: Settings,
      onSelect: () =>
        void (thing.kind === 'lesson'
          ? navigate({
              to: '/lessons/$lessonId',
              params: { lessonId: thing.id },
              state: OPEN_SETTINGS,
            })
          : navigate({
              to: '/courses/$courseId',
              params: { courseId: thing.id },
              state: OPEN_SETTINGS,
            })),
    },
    {
      key: 'delete',
      label: t('personal.delete'),
      icon: Trash2,
      destructive: true,
      onSelect: () => {
        const deleted = deleteItems(
          thing.kind === 'lesson' ? { lessons: [thing.id] } : { courses: [thing.id] },
        )
        if (deleted) sayUndo(t('common:item.deleted', { title }), deleted.undo)
      },
    },
  ]
}
