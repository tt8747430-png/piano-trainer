import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectLearned, useProgress } from '@/entities/progress'
import { NewDial, ScreenHeader } from '@/shared/ui'
import { PlaceActions } from '@/widgets/app-nav'
import { ContinueAction } from '@/widgets/continue-action'
import {
  CourseCovers,
  LevelRows,
  NewOwnSheet,
  OwnItems,
  useNewOwnActions,
  type OwnKind,
} from '@/widgets/curriculum'

export function LearnPage() {
  const { t } = useTranslation('learn')
  const [making, setMaking] = useState<OwnKind | null>(null)
  const newActions = useNewOwnActions(setMaking)
  const firstVisit = Object.keys(useProgress(selectLearned)).length === 0
  return (
    <div className="flex flex-col pb-8">
      <ScreenHeader title={t('title')} large tools={<PlaceActions />} />
      <div className="mt-2 flex min-w-0 flex-col gap-8 lg:mt-4">
        <ContinueAction />
        <LevelRows />
        <CourseCovers />
        <OwnItems />
      </div>
      <NewDial label={t('own.newOwn')} actions={newActions} quiet={firstVisit} />
      <NewOwnSheet kind={making} onClose={() => setMaking(null)} />
    </div>
  )
}
