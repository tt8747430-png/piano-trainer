import { useLocale } from '@piano/ui/lib'
import { BackButton, ScreenHeader } from '@piano/ui'
import { useParams, useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useCan } from '@/entities/library'
import { journeyById, type Journey } from '@/entities/lesson'
import { localText } from '@/shared/i18n'
import { useSetSearch } from '@/shared/lib'
import { LevelEditor, LevelLessons, type LearnEdit } from '@/widgets/collection'

export function LevelPage() {
  const { levelId } = useParams({ from: '/shell/levels/$levelId' })
  const journey = journeyById(levelId)
  return journey ? <Level key={journey.id} journey={journey} /> : null
}

function Level({ journey }: { journey: Journey }) {
  const locale = useLocale()
  const { edit } = useSearch({ from: '/shell/levels/$levelId' })
  const show = useSetSearch<LearnEdit>()
  const editable = useCan('reorder', { curriculum: 'level' })
  const editing = edit && editable
  const title = localText(journey.title, locale)
  const bar = (actions: ReactNode) => (
    <ScreenHeader
      title={title}
      titleStyle="on-page-phone"
      back={<BackButton />}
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
  if (editing)
    return (
      <div className="flex flex-col pb-8">
        <LevelEditor journey={journey} bar={bar} />
      </div>
    )
  return (
    <div className="flex flex-col pb-8">
      {bar(null)}
      <div className="mt-1 flex min-w-0 flex-col gap-4 lg:mt-6">
        <p
          aria-hidden
          className="text-3xl/[1.15] font-semibold tracking-title text-balance wrap-break-word hyphens-long-words large-text:text-[10.5vw]/[1.15] lg:hidden"
        >
          {title}
        </p>
        <LevelLessons journey={journey} />
      </div>
    </div>
  )
}
