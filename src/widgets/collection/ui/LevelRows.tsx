import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { allJourneys, type Journey } from '@/entities/lesson'
import { selectLearned, useProgress } from '@/entities/progress'
import { localText } from '@/shared/i18n'
import { cn, useLocale } from '@piano/ui/lib'
import { useFold } from '@/features/preferences'
import { Group, OpensPageChevron } from '@piano/ui'
import { journeyProgress } from '@/features/progress'

function LevelRing({ n, share }: { n: number; share: number }) {
  return (
    <span
      aria-hidden
      className="grid size-11 shrink-0 place-items-center rounded-control large-text:hidden"
      style={{
        background: `conic-gradient(var(--color-success) ${Math.round(share * 100)}%, var(--color-hairline) 0)`,
      }}
    >
      <span className="grid size-9 place-items-center rounded-control bg-card text-subhead font-bold tabular-nums">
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
      <Link
        to="/levels/$levelId"
        params={{ levelId: journey.id }}
        className="group flex min-h-20 items-center gap-3 px-3 py-2 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3 lg:card lg:min-h-21 lg:py-2.5"
      >
        <LevelRing n={i + 1} share={share} />
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="leading-natural font-semibold large-text:hyphens-long-words large-text:wrap-break-word">
            {t(`common:stage.${journey.stage}`)}
          </span>
          <span className="text-sm leading-natural text-pretty text-muted-foreground">
            {localText(journey.title, locale)}
            <span className="hidden large-text:inline lg:inline"> · {count}</span>
          </span>
        </span>
        <span className="shrink-0 text-sm whitespace-nowrap text-muted-foreground tabular-nums large-text:hidden lg:hidden">
          {count}
        </span>
        <span className="lg:hidden">
          <OpensPageChevron />
        </span>
      </Link>
    )
  }
  return (
    <Group level="section" surface="bare" title={t('learn:levels')} fold={fold}>
      <div className="@container">
        <ul
          className={cn(
            'flex flex-col rows-hairline overflow-hidden card',
            'lg:grid lg:grid-cols-2 lg:@min-[58rem]:grid-cols-4 lg:gap-4 lg:overflow-visible lg:rounded-none lg:ring-0 lg:bg-transparent lg:[&>li]:after:hidden',
          )}
        >
          {allJourneys().map((journey, i) => (
            <li key={journey.id}>{row(journey, i)}</li>
          ))}
        </ul>
      </div>
    </Group>
  )
}
