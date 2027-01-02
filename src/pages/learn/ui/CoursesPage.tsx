import { ScreenHeader } from '@piano/ui'
import { loadedPart } from '@piano/ui/lib'
import { useSearch } from '@tanstack/react-router'
import { Suspense, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { About } from '@/entities/lesson'
import {
  CourseShelves,
  CoursesAbout,
  ShelfEditor,
  type AboutEditing,
  useLearnEdit,
} from '@/widgets/collection'

const LoadedText = loadedPart(() => import('./about-text').then((module) => module.RichText))

const LoadedEditor = loadedPart(() =>
  import('./about-text').then((module) => module.RichTextEditor),
)

const aboutView = (about: About, label: string) => (
  <Suspense fallback={null}>
    <section aria-label={label} className="flex flex-col gap-6">
      <LoadedText props={{ sections: about }} />
    </section>
  </Suspense>
)

function AboutEditor(editing: AboutEditing) {
  return (
    <Suspense fallback={null}>
      <LoadedEditor props={editing} />
    </Suspense>
  )
}

export function CoursesPage() {
  const { t } = useTranslation('learn')
  const search = useSearch({ from: '/shell/courses' })
  const learnEdit = useLearnEdit(search, { curriculum: 'shelf' })
  const bar = (actions: ReactNode) => (
    <ScreenHeader
      title={t('courses')}
      titleStyle="large"
      back
      info={<CoursesAbout aboutView={aboutView} />}
      edit={learnEdit.action(actions)}
    />
  )
  return (
    <div className="flex flex-col pb-8">
      {learnEdit.editing ? (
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
