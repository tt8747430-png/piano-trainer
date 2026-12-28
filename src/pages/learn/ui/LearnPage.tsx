import { Plus } from 'lucide-react'
import { PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Group, Row, ScreenHeader, ActionMenu } from '@piano/ui'
import { PhoneSearchButton } from '@/widgets/app-nav'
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
  return (
    <div className="flex flex-col pb-8">
      <ScreenHeader
        title={t('title')}
        titleStyle="large"
        tools={
          <>
            <PhoneSearchButton />
            <ActionMenu
              label={t('personal.new')}
              shows="label"
              icon={Plus}
              actions={newActions}
              tone="outline"
            />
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
            icon={PAGE_TILES.glossary.icon}
            paint={PAGE_TILES.glossary.paint}
            render={<Link to="/glossary" />}
          />
        </Group>
      </div>
      <NewLearnItemSheet kind={making} onClose={() => setMaking(null)} />
    </div>
  )
}
