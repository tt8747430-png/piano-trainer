import { useNavigate } from '@tanstack/react-router'
import { Copy, Library, Settings, Trash2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useDeviceCoursesApi, type OwnCourse } from '@/entities/course'
import { useProgressStoreApi } from '@/entities/progress'
import { duplicateDeviceCourse, duplicateDeviceLesson } from '@/features/manage-items'
import { OPEN_SETTINGS } from '@/shared/lib'
import { LessonIcon, say, sayUndo, type MenuAction } from '@/shared/ui'
import { deleteDeviceItems } from '../model/delete-learner-items'

type LearnerItem =
  | { readonly kind: 'lesson'; readonly id: string }
  | { readonly kind: 'course'; readonly id: OwnCourse['id'] }

export function useItemRowActions(thing: LearnerItem, title: string): readonly MenuAction[] {
  const { t } = useTranslation('learn')
  const navigate = useNavigate()
  const store = useDeviceCoursesApi()
  const progress = useProgressStoreApi()
  return [
    {
      key: 'open',
      label: t('own.open'),
      icon: thing.kind === 'lesson' ? LessonIcon : Library,
      onSelect: () =>
        void (thing.kind === 'lesson'
          ? navigate({ to: '/lessons/$lessonId', params: { lessonId: thing.id } })
          : navigate({ to: '/courses/$courseId', params: { courseId: thing.id } })),
    },
    {
      key: 'duplicate',
      label: t('own.duplicate'),
      icon: Copy,
      onSelect: () => {
        const name = t('own.copyName', { name: title })
        const made =
          thing.kind === 'lesson'
            ? duplicateDeviceLesson(store, thing.id, name)
            : duplicateDeviceCourse(store, thing.id, name)
        if (made) say(t('own.duplicated'))
      },
    },
    {
      key: 'settings',
      label: t('own.settings'),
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
      label: t('own.delete'),
      icon: Trash2,
      destructive: true,
      onSelect: () => {
        const deleted = deleteDeviceItems(
          store,
          progress,
          thing.kind === 'lesson' ? { lessons: [thing.id] } : { courses: [thing.id] },
        )
        if (deleted) sayUndo(t('own.deleted', { title }), deleted.undo)
      },
    },
  ]
}
