import { ArrowUpDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { PublicSort } from '@/shared/api/public-library'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { ActionMenu, Button, StatusMessage } from '@piano/ui'
import { EXPLORE_COLUMNS, ExploreFeedCard } from '@/widgets/collection'
import { EXPLORE_SHELVES, type SongsHome } from '../model/explore-view'
import { ExplorePeople } from './ExplorePeople'
import { ExploreEmpty, ExploreLoading, ExploreFailed } from './ExploreStates'
import { useExploreFeed } from './use-explore-feed'

type ExploreFeed = ReturnType<typeof useExploreFeed>

export function ExploreSort({
  home,
  feed,
  onSort,
  counted = true,
}: {
  home: SongsHome
  feed: ExploreFeed
  onSort: (sort: PublicSort) => void
  counted?: boolean
}) {
  const { t } = useTranslation(['songs', 'common'])
  if (feed.browse.kind === 'loading') return <div aria-hidden className="h-11 shrink-0" />
  if (feed.browse.kind !== 'found' || feed.entries.length === 0) return null
  const sort = home.shelf || 'new'
  const patterns = home.cat === 'patterns'
  const current = t(`explore.shelves.${sort}`)
  const label = t('common:labelled', { label: t('explore.sort'), value: current })
  return (
    <div className="flex shrink-0 items-center justify-end gap-4 px-1 large-text:flex-wrap large-text:justify-between large-text:gap-y-0">
      {counted ? (
        <span className="text-sm font-semibold text-muted-foreground tabular-nums whitespace-nowrap">
          {t(patterns ? 'explore.patternCount' : 'explore.songCount', {
            count: feed.entries.length,
          })}
        </span>
      ) : null}
      <ActionMenu
        label={label}
        align="end"
        button={
          <Button tone="link" icon={ArrowUpDown} label={label}>
            {current}
          </Button>
        }
        actions={EXPLORE_SHELVES.map((value) => ({
          key: value,
          label: t(`explore.shelves.${value}`),
          checked: value === sort,
          onSelect: () => onSort(value),
        }))}
      />
    </div>
  )
}

export function ExploreResults({
  home,
  feed,
  onClear,
}: {
  home: SongsHome
  feed: ExploreFeed
  onClear: () => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const laptop = useMediaQuery(LAPTOP)
  const { browse, retry, entries } = feed
  const patterns = home.kind !== 'people' && home.cat === 'patterns'
  const query = home.q.trim()
  const head = (
    <div
      role="row"
      className={`${EXPLORE_COLUMNS} sticky top-screen-bar z-under-dock h-10 border-b border-border bg-background`}
    >
      {(['title', 'composerKey', 'type', 'sharedBy', 'saves'] as const).map((column) => (
        <span
          key={column}
          role="columnheader"
          className="text-sm font-semibold text-muted-foreground"
        >
          {t(`table.${column}`)}
        </span>
      ))}
      <span role="columnheader" aria-hidden />
    </div>
  )
  return (
    <section className="flex flex-col gap-3">
      {browse.kind === 'loading' ? (
        <ExploreLoading head={laptop ? head : undefined} rows={laptop ? 4 : 3} />
      ) : browse.kind === 'failed' ? (
        <ExploreFailed reason={browse.reason} onRetry={retry} />
      ) : home.kind === 'people' ? (
        <ExplorePeople entries={browse.entries} query={home.q} onClear={onClear} />
      ) : entries.length === 0 && query ? (
        <StatusMessage
          kind="no-match"
          title={t(patterns ? 'explore.noMatchPatterns' : 'explore.noMatch', { query })}
          action={
            <Button tone="outline" onClick={onClear} size="large">
              {t('common:clearSearch')}
            </Button>
          }
        />
      ) : entries.length === 0 ? (
        <ExploreEmpty />
      ) : laptop ? (
        <div role="table" aria-label={t('common:nav.explore')} className="border-t border-border">
          {head}
          {entries.map((entry) => (
            <ExploreFeedCard key={entry.id} entry={entry} table />
          ))}
        </div>
      ) : (
        <ul
          aria-label={t('common:nav.explore')}
          className="card flex flex-col overflow-hidden rows-hairline"
        >
          {entries.map((entry) => (
            <ExploreFeedCard key={entry.id} entry={entry} />
          ))}
        </ul>
      )}
    </section>
  )
}
