import { BackButton, ScreenHeader } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { lazy, Suspense, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { About } from '@/entities/lesson'
import { useCan } from '@/entities/library'
import { useSetSearch } from '@/shared/lib'
import {
  CourseShelves,
  CoursesAbout,
  ShelfEditor,
  type AboutEditing,
  type LearnEdit,
} from '@/widgets/collection'

const RichText = lazy(() =>
  import('@/widgets/document').then((module) => ({ default: module.RichText })),
)

const RichTextEditor = lazy(() =>
  import('@/widgets/document').then((module) => ({ default: module.RichTextEditor })),
)

const aboutView = (about: About, label: string) => (
  <Suspense fallback={null}>
    <section aria-label={label} className="flex flex-col gap-6">
      <RichText sections={about} />
    </section>
  </Suspense>
)

function AboutEditor(editing: AboutEditing) {
  return (
    <Suspense fallback={null}>
      <RichTextEditor {...editing} />
    </Suspense>
  )
}

export function CoursesPage() {
  const { t } = useTranslation('learn')
  const { edit } = useSearch({ from: '/shell/courses' })
  const show = useSetSearch<LearnEdit>()
  const editable = useCan('reorder', { curriculum: 'shelf' })
  const editing = edit && editable
  const bar = (actions: ReactNode) => (
    <ScreenHeader
      title={t('courses')}
      titleStyle="large"
      back={<BackButton />}
      tools={<CoursesAbout aboutView={aboutView} />}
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
        <ShelfEditor bar={bar} AboutEditor={AboutEditor} />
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
