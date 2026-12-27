import { useLocale, type LocalText } from '@piano/ui/lib'
import { Suspense, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { courseById } from '@/entities/course'
import type { Compiled } from '@/features/edit-text'
import { InLocale, localText } from '@/shared/i18n'
import { AboutView, LessonSections } from '@/widgets/document'

function Said({ text }: { text: LocalText | undefined }) {
  const locale = useLocale()
  const said = text ? localText(text, locale) : ''
  return said ? <p className="max-w-[65ch] text-lg/[1.55] text-pretty">{said}</p> : null
}

function Body({ compiled }: { compiled: Compiled }) {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  switch (compiled.kind) {
    case 'lesson':
      return <LessonSections lesson={compiled.value} listening={-1} />
    case 'course':
      return (
        <>
          <Said text={compiled.value.line} />
          <Said text={compiled.value.summary} />
          <AboutView about={compiled.value.about} label={t('texts.preview')} />
        </>
      )
    case 'journey':
      return (
        <>
          <Said text={compiled.value.goal} />
          <ol className="flex list-decimal flex-col gap-2 ps-6 text-lg/[1.55]">
            {compiled.value.chapters.map((chapter) => (
              <li key={chapter.id}>{localText(chapter.title, locale)}</li>
            ))}
          </ol>
        </>
      )
    case 'catalog':
      return (
        <>
          <ol className="flex list-decimal flex-col gap-2 ps-6 text-lg/[1.55]">
            {compiled.value.courses.map((id) => {
              const course = courseById(id)
              return <li key={id}>{course ? localText(course.title, locale) : id}</li>
            })}
          </ol>
          <AboutView about={compiled.value.about} label={t('texts.preview')} />
        </>
      )
  }
}

function Title({ compiled }: { compiled: Compiled }) {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  return (
    <h2 className="font-sans text-[1.75rem]/[1.2] font-bold tracking-title text-balance">
      {compiled.kind === 'catalog'
        ? t('drafts.kinds.catalog')
        : localText(compiled.value.title, locale)}
    </h2>
  )
}

export function TextPreview({
  compiled,
  russian,
  problem,
}: {
  compiled: Compiled | null
  russian: boolean
  problem: ReactNode
}) {
  const { t } = useTranslation('admin')
  const shown = compiled ? (
    <div className="flex flex-col gap-4">
      <Title compiled={compiled} />
      <div className="flex flex-col gap-8">
        <Body compiled={compiled} />
      </div>
    </div>
  ) : (
    problem
  )
  return (
    <section
      aria-label={russian ? t('texts.previewRu') : t('texts.preview')}
      className="flex min-w-0 flex-col gap-4 rounded-card bg-card px-5 pt-5 pb-7 ring-1 ring-border lg:px-6"
    >
      <h2 className="font-sans text-footnote font-semibold tracking-caps text-muted-foreground uppercase">
        {russian ? t('texts.previewRu') : t('texts.preview')}
      </h2>
      {russian ? (
        <Suspense fallback={null}>
          <InLocale locale="ru">{shown}</InLocale>
        </Suspense>
      ) : (
        shown
      )}
    </section>
  )
}
