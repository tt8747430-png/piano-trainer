import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { allJourneys, type Journey } from '@/entities/lesson'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, Row } from '@piano/ui'
import { journeyProgress } from '@/features/progress'

function LevelRing({ n, share }: { n: number; share: number }) {
  return (
    <span
      aria-hidden
      className="grid size-11 shrink-0 place-items-center rounded-control large-text:hidden"
      style={{
        background: `conic-gradient(var(--color-success) ${Math.round(share * 100)}%, var(--color-border) 0)`,
      }}
    >
      <span className="grid size-9 place-items-center rounded-control bg-card text-sm font-semibold tabular-nums">
        {n}
      </span>
    </span>
  )
}

export function LevelRows() {
  const { t } = useTranslation(['learn', 'common'])
  const locale = useLocale()
  const fold = useFold('learn.levels')
  const learned = useProgress(selectLearned)
  const row = (journey: Journey, i: number) => {
    const progress = journeyProgress(journey, learned)
    const share = progress.total === 0 ? 0 : progress.done / progress.total
    const count = t('learn:journey.of', { learned: progress.done, total: progress.total })
    return (
      <Row
        as="link"
        size="place"
        lead={<LevelRing n={i + 1} share={share} />}
        title={t(`common:stage.${journey.stage}`)}
        detail={localText(journey.title, locale)}
        count={count}
        render={<Link to="/levels/$levelId" params={{ levelId: journey.id }} />}
      />
    )
  }
  return (
    <Group list level="section" surface="columns" title={t('learn:levels')} fold={fold}>
      {allJourneys().map((journey, i) => (
        <li key={journey.id}>{row(journey, i)}</li>
      ))}
    </Group>
  )
}
