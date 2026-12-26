import { Link } from '@tanstack/react-router'
import { BookA } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectLearned, useProgress } from '@/entities/progress'
import { Group, NewDial, NewMenu, Row, ScreenHeader } from '@/shared/ui'
import { PlaceActions } from '@/widgets/app-nav'
import { ContinueAction } from '@/widgets/item-head'
import {
  CourseCovers,
  LevelRows,
  NewLearnItemSheet,
  useNewLearnItemActions,
  YourLessons,
  type LearnItemKind,
} from '@/widgets/collection'

export function LearnPage() {
  const { t } = useTranslation('learn')
  const [making, setMaking] = useState<LearnItemKind | null>(null)
  const newActions = useNewLearnItemActions(setMaking)
  const firstVisit = Object.keys(useProgress(selectLearned)).length === 0
  return (
    <div className="flex flex-col pb-8">
      <ScreenHeader
        title={t('title')}
        large
        tools={
          <>
            <PlaceActions />
            <NewMenu label={t('personal.new')} actions={newActions} quiet />
          </>
        }
      />
      <div className="mt-2 flex min-w-0 flex-col gap-8 lg:mt-4">
        <ContinueAction />
        <LevelRows />
        <CourseCovers />
        <YourLessons />
        <Group level="section" title={t('glossary.group')}>
          <Row
            as="link"
            title={t('glossary.title')}
            detail={t('glossary.detail')}
            icon={BookA}
            paint="lilac"
            render={<Link to="/glossary" />}
          />
        </Group>
      </div>
      <NewDial label={t('personal.new')} actions={newActions} quiet={firstVisit} />
      <NewLearnItemSheet kind={making} onClose={() => setMaking(null)} />
    </div>
  )
}
