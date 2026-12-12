import { useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useCan } from '@/entities/library'
import { useSetSearch } from '@/shared/lib'
import { BackButton, ScreenHeader } from '@/shared/ui'
import { CourseShelves, CoursesAbout, ShelfEditor, type LearnEdit } from '@/widgets/collection'

export function CoursesPage() {
  const { t } = useTranslation('learn')
  const { edit } = useSearch({ from: '/shell/courses' })
  const show = useSetSearch<LearnEdit>()
  const editable = useCan('reorder', { curriculum: 'shelf' })
  const editing = edit && editable
  const bar = (actions: ReactNode) => (
    <ScreenHeader
      title={t('courses')}
      large
      back={<BackButton />}
      tools={<CoursesAbout />}
      edit={
        editable
          ? {
              editing,
              onEdit: () => show({ edit: true }),
              onDone: () => show({ edit: false }),
              publish: actions,
            }
          : undefined
      }
    />
  )
  return (
    <div className="flex flex-col pb-8">
      {editing ? (
        <ShelfEditor bar={bar} />
      ) : (
        <>
          {bar(null)}
          <div className="mt-2 lg:mt-6">
            <CourseShelves />
          </div>
        </>
      )}
    </div>
  )
}
