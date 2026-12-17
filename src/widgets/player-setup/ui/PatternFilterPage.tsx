import { useTranslation } from 'react-i18next'
import type { PatternChoice } from '@/entities/pattern'
import { STAGES, type Stage } from '@/entities/step'
import { Choice } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { PRACTICE_SORTS, type PracticeLibraryView } from '@/features/manage-items'
import { usePatternLibrary } from '../model/use-pattern-library'

function GroupTitle({ children }: { children: string }) {
  return <h3 className="mx-1 mt-2 -mb-1 caps">{children}</h3>
}

const GROUP_CHIPS = 'my-0 gap-y-2 px-0.5'

export function PatternFilterPage({
  view,
  chosen,
  onView,
  onDone,
}: {
  view: PracticeLibraryView
  chosen: PatternChoice
  onView: (change: Partial<PracticeLibraryView>) => void
  onDone: () => void
}) {
  const { t } = useTranslation(['player', 'practice', 'common'])
  const { shown } = usePatternLibrary({ ...view, stage: 'any' }, chosen)
  const countOf = (stage: Stage | 'any') =>
    stage === 'any' ? shown.items.length : shown.items.filter((item) => item.stage === stage).length
  const sortName = (sort: PracticeLibraryView['sort']) =>
    t(sort === 'group' ? 'practice:library.table.book' : `practice:library.table.${sort}`)
  const kept = countOf(view.stage)
  return (
    <div className="flex flex-col gap-3">
      <GroupTitle>{t('practice:library.sortBy')}</GroupTitle>
      <Choice
        look="chips"
        label={t('practice:library.sortBy')}
        tone="honey"
        className={GROUP_CHIPS}
        value={view.sort}
        options={PRACTICE_SORTS.map((sort) => ({ value: sort, label: sortName(sort) }))}
        onChange={(sort) => onView({ sort })}
      />
      <GroupTitle>{t('practice:library.table.level')}</GroupTitle>
      <Choice<Stage | 'any'>
        look="chips"
        label={t('practice:library.table.level')}
        tone="honey"
        className={GROUP_CHIPS}
        value={view.stage}
        options={[
          { value: 'any', label: t('practice:library.all'), count: countOf('any') },
          ...STAGES.filter((stage) => countOf(stage) > 0 || stage === view.stage).map((stage) => ({
            value: stage,
            label: t(`common:stage.${stage}`),
            count: countOf(stage),
          })),
        ]}
        onChange={(stage) => onView({ stage })}
      />
      <div className="flex gap-2 pt-2">
        <Button
          variant="soft"
          onClick={() => onView({ stage: 'any', sort: 'group' })}
          className="rounded-control border-transparent px-4 text-subhead"
        >
          {t('player:patternSheet.reset')}
        </Button>
        <Button onClick={onDone} size="lg" className="min-w-0 flex-1">
          {kept > 0
            ? t('practice:library.kinds.accompaniment.show', { count: kept })
            : t('practice:library.showNone')}
        </Button>
      </div>
    </div>
  )
}
