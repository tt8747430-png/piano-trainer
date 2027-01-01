import { useLocale } from '@piano/ui/lib'
import { ScreenHeader } from '@piano/ui'
import { useParams, useSearch } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { journeyById, type Journey } from '@/entities/lesson'
import { localText } from '@/shared/i18n'
import { LevelEditor, LevelLessons, useLearnEdit } from '@/widgets/collection'

export function LevelPage() {
  const { levelId } = useParams({ from: '/shell/levels/$levelId' })
  const journey = journeyById(levelId)
  return journey ? <Level key={journey.id} journey={journey} /> : null
}

function Level({ journey }: { journey: Journey }) {
  const locale = useLocale()
  const search = useSearch({ from: '/shell/levels/$levelId' })
  const learnEdit = useLearnEdit(search, { curriculum: 'level' })
  const title = localText(journey.title, locale)
  const bar = (actions: ReactNode) => (
    <ScreenHeader title={title} titleStyle="on-page" back edit={learnEdit.action(actions)} />
  )
  if (learnEdit.editing)
    return (
      <div className="flex flex-col pb-8">
        <LevelEditor journey={journey} bar={bar} />
      </div>
    )
  return (
    <div className="flex flex-col pb-8">
      {bar(null)}
      <LevelLessons journey={journey} />
    </div>
  )
}
