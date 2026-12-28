import { ScreenHeader, Choice, FilteredSearch, filterOf } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import type { PublicSort } from '@/shared/api/public-library'
import { useSetSearch } from '@/shared/lib'
import {
  EXPLORE_CATEGORIES,
  EXPLORE_KINDS,
  EXPLORE_SHELVES,
  type SongsHome,
} from '../model/explore-view'
import { ExploreResults } from './ExploreResults'
import { useExploreFeed } from './use-explore-feed'
import { FRESH } from './songs-fresh'

export function ExploreScreen({ home }: { home: SongsHome }) {
  const { t } = useTranslation(['songs', 'common'])
  const show = useSetSearch<SongsHome>()
  const laptop = useMediaQuery(LAPTOP)
  const songs = home.kind !== 'people'
  const feed = useExploreFeed(home)
  const byName = home.by
    ? [
        filterOf({
          id: 'by',
          title: t('explore.people'),
          value: home.by,
          any: '',
          options: [{ value: home.by, label: home.by }],
          onChange: (by) => show({ by }),
          chip: (name) => t('explore.by', { name }),
        }),
      ]
    : []
  const sort = filterOf<PublicSort>({
    id: 'sort',
    title: t('explore.sort'),
    value: home.shelf || 'new',
    options: EXPLORE_SHELVES.map((value) => ({ value, label: t(`explore.shelves.${value}`) })),
    onChange: (shelf) => show({ shelf }),
  })
  const search = {
    value: home.q,
    onChange: (q: string) => show({ q }),
    label: t('explore.search'),
    screen: t('common:nav.explore'),
  }
  const filters = songs ? [...byName, sort] : []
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
      className="max-lg:-mx-gutter max-lg:-my-1.25 max-lg:flex-nowrap max-lg:overflow-x-auto max-lg:px-gutter max-lg:py-1.25 max-lg:scrollbar-none"
    />
  )
  const count =
    songs && feed.browse.kind === 'found' && feed.entries.length > 0
      ? t(home.cat === 'patterns' ? 'explore.patternCount' : 'explore.songCount', {
          count: feed.entries.length,
        })
      : undefined
  if (laptop)
    return (
      <div className="flex flex-col gap-4 pb-4">
        <ScreenHeader
          title={t('common:nav.explore')}
          count={count}
          search={<FilteredSearch at="bar" search={search} filters={filters} />}
        />
        <div className="flex min-w-0 flex-col items-start gap-3 xl:flex-row xl:items-center xl:gap-4">
          <div className="w-55 shrink-0">{kinds}</div>
          <FilteredSearch at="under" search={search} filters={filters}>
            {songs && !home.by ? categories : null}
          </FilteredSearch>
        </div>
        {results}
      </div>
    )
  return (
    <div className="flex flex-col gap-4 pb-4">
      <ScreenHeader
        title={t('common:nav.explore')}
        count={count}
        back={{ label: t('title'), onClick: () => show({ ...FRESH, view: 'library' }) }}
      />
      <div className="-mt-2">
        <FilteredSearch at="row" search={search} filters={filters}>
          {kinds}
          {songs && !home.by ? categories : null}
        </FilteredSearch>
      </div>
      {results}
    </div>
  )
}
