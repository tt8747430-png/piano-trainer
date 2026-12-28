import { ScreenHeader, Choice, FilteredSearch, filterOf, SearchField, BackButton } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import { EXPLORE_CATEGORIES, EXPLORE_KINDS, type SongsHome } from '../model/explore-view'
import { ExploreResults, ExploreSort } from './ExploreResults'
import { useExploreFeed } from './use-explore-feed'
import { FRESH } from './songs-fresh'

export function ExploreScreen({ home }: { home: SongsHome }) {
  const { t } = useTranslation(['songs', 'common'])
  const show = useSetSearch<SongsHome>()
  const laptop = useMediaQuery(LAPTOP)
  const songs = home.kind !== 'people'
  const feed = useExploreFeed(home)
  const search = (
    <SearchField
      value={home.q}
      onChange={(q) => show({ q })}
      label={t('explore.search')}
      screen={t('common:nav.explore')}
    />
  )
  const sort = <ExploreSort home={home} feed={feed} onSort={(shelf) => show({ shelf })} />
  const byChip = home.by ? (
    <FilteredSearch
      at="under"
      filters={[
        filterOf({
          id: 'by',
          title: t('explore.people'),
          value: home.by,
          any: '',
          options: [{ value: home.by, label: home.by }],
          onChange: (by) => show({ by }),
          chip: (name) => t('explore.by', { name }),
        }),
      ]}
      showLabel={t('explore.songCount', { count: feed.entries.length })}
      onClear={() => show({ by: '' })}
    />
  ) : null
  const results = <ExploreResults home={home} feed={feed} onClear={() => show({ q: '' })} />
  const kinds = (
    <Choice
      label={t('explore.kinds.label')}
      value={home.kind}
      options={EXPLORE_KINDS.map((kind) => ({
        value: kind,
        label: t(`explore.kinds.${kind}`),
      }))}
      onChange={(kind) => show({ kind, by: '' })}
    />
  )
  const categories = (
    <Choice
      look="chips"
      label={t('explore.categories.label')}
      value={home.cat}
      options={EXPLORE_CATEGORIES.map((cat) => ({
        value: cat,
        label: t(`explore.categories.${cat}`),
      }))}
      onChange={(cat) => show({ cat })}
    />
  )
  if (laptop)
    return (
      <div className="flex flex-col gap-4 pb-4">
        <ScreenHeader
          title={t('common:nav.explore')}
          count={
            songs && feed.browse.kind === 'found' && feed.entries.length > 0
              ? t(home.cat === 'patterns' ? 'explore.patternCount' : 'explore.songCount', {
                  count: feed.entries.length,
                })
              : undefined
          }
          search={search}
        />
        <div className="flex min-w-0 flex-col items-start gap-3 xl:flex-row xl:items-center xl:gap-4">
          <div className="w-55 shrink-0">{kinds}</div>
          <div className="min-w-0 flex-1 max-xl:w-full">
            {songs ? (byChip ?? categories) : null}
          </div>
          {songs ? (
            <ExploreSort
              home={home}
              feed={feed}
              onSort={(shelf) => show({ shelf })}
              counted={false}
            />
          ) : null}
        </div>
        {results}
      </div>
    )
  return (
    <div className="flex flex-col gap-4 pb-4">
      <ScreenHeader
        title={t('common:nav.explore')}
        back={<BackButton label={t('title')} onClick={() => show({ ...FRESH, view: 'library' })} />}
      />
      <div className="-mt-2 flex min-w-0 flex-col gap-4">
        {search}
        {kinds}
        {songs ? (
          <div className="flex flex-col gap-1">
            {byChip ?? categories}
            {sort}
          </div>
        ) : null}
      </div>
      {results}
    </div>
  )
}
