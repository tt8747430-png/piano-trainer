import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { allJourneys, type Journey } from '@/entities/lesson'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, LevelMark, ProgressBar, Row } from '@piano/ui'
import { stageRank } from '@/entities/step'
import { journeyProgress } from '@/features/progress'

export function LevelRows() {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const fold = useFold('learn.levels')
  const learned = useProgress(selectLearned)
  const row = (journey: Journey) => {
    const progress = journeyProgress(journey, learned)
    const count = t('learn:journey.of', { learned: progress.done, total: progress.total })
    return (
      <Row
        as="link"
        size="place"
        lead={<LevelMark rank={stageRank(journey.stage)} size="tile" />}
        title={t(`common:stage.${journey.stage}`)}
        detail={localText(journey.title, locale)}
        count={count}
        render={<Link to="/levels/$levelId" params={{ levelId: journey.id }} />}
      >
        {progress.done > 0 ? (
          <span className="mt-1 flex">
            <ProgressBar done={progress.done} total={progress.total} />
          </span>
        ) : null}
      </Row>
    )
  }
  return (
    <Group list level="section" surface="columns" title={t('learn:levels')} fold={fold}>
      {allJourneys().map((journey) => (
        <li key={journey.id}>{row(journey)}</li>
      ))}
    </Group>
  )
}
