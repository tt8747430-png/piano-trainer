import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { Button, Group, StatusMessage } from '@piano/ui'
import { BROWSED_MOST } from '@/shared/api/public-library'
import {
  EXPLORE_COLUMNS,
  EXPLORE_HEADINGS,
  ExploreFeedCard,
  ReportDialog,
} from '@/widgets/collection'
import type { SongsHome } from '../model/explore-view'
import { ExplorePeople } from './ExplorePeople'
import { ExploreEmpty, ExploreLoading, ExploreFailed } from './ExploreStates'
import { useExploreFeed } from './use-explore-feed'

type ExploreFeed = ReturnType<typeof useExploreFeed>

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
  const [reported, setReported] = useState('')
  const [reporting, setReporting] = useState(false)
  const report = (id: string) => {
    setReported(id)
    setReporting(true)
  }
  const { browse, retry, entries } = feed
  const patterns = home.kind !== 'people' && home.cat === 'patterns'
  const kind = patterns ? 'pattern' : 'song'
  const query = home.q.trim()
  const head = (
    <div
      role="row"
      className={`${EXPLORE_COLUMNS[kind]} sticky top-screen-bar z-under-dock min-h-11 border-b border-border bg-background py-2`}
    >
      {EXPLORE_HEADINGS[kind].map((column) => (
        <span key={column} role="columnheader" className="section-label">
          {t(`table.${column}`)}
        </span>
      ))}
      <span role="columnheader" aria-hidden />
    </div>
  )
  return (
    <section className="flex flex-col gap-3">
      {browse.kind === 'loading' ? (
        <ExploreLoading kind={kind} head={laptop ? head : undefined} rows={laptop ? 4 : 3} />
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
        <div
          role="table"
          aria-label={t('common:nav.explore')}
          className="@container/explore border-t border-border"
        >
          {head}
          {entries.map((entry) => (
            <ExploreFeedCard key={entry.id} entry={entry} table onReport={() => report(entry.id)} />
          ))}
        </div>
      ) : (
        <Group list label={t('common:nav.explore')}>
          {entries.map((entry) => (
            <ExploreFeedCard key={entry.id} entry={entry} onReport={() => report(entry.id)} />
          ))}
        </Group>
      )}
      {browse.kind === 'found' && browse.entries.length >= BROWSED_MOST ? (
        <p className="px-1 text-base text-pretty text-muted-foreground">
          {t('explore.onlyFirst', { most: BROWSED_MOST })}
        </p>
      ) : null}
      <ReportDialog itemId={reported} kind={kind} open={reporting} onOpenChange={setReporting} />
    </section>
  )
}
