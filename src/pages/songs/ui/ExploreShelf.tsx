import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { titled, useSetSearch } from '@/shared/lib'
import { Group, Row } from '@piano/ui'
import { PublicCover } from '@/features/share'
import { useAuthorName } from '@/widgets/collection'
import type { PublicEntry } from '@/shared/api/public-library'
import type { SongsHome } from '../model/explore-view'
import { useExploreBrowse } from '../model/use-explore-browse'
import { FRESH } from './songs-fresh'

const SHOWN = 6

function ShelfCard({ entry }: { entry: PublicEntry }) {
  const author = useAuthorName(entry)
  return (
    <Link
      to="/songs/public/$itemId"
      params={{ itemId: entry.id }}
      state={titled(entry.title)}
      className="flex flex-col gap-1.5 rounded-inner text-foreground focus-visible:outline-offset-2"
    >
      <PublicCover entry={entry} size="wide" />
      <span className="line-clamp-2 text-sm leading-tight font-semibold">{entry.title}</span>
      <span className="truncate text-sm text-muted-foreground">{author}</span>
    </Link>
  )
}

export function ExploreShelf() {
  const { t } = useTranslation(['songs', 'common'])
  const show = useSetSearch<SongsHome>()
  const { browse } = useExploreBrowse({ cat: 'all', sort: 'new', q: '' })
  const shown = browse.kind === 'found' ? browse.entries.slice(0, SHOWN) : []
  return (
    <Group
      level="section"
      surface="bare"
      title={t('common:nav.explore')}
      action={{
        label: t('explore.seeAll'),
        onClick: () => show({ ...FRESH, view: 'explore' }),
      }}
    >
      {shown.length > 0 ? (
        <ul className="-mx-gutter -my-1.5 flex snap-x snap-mandatory scroll-px-gutter gap-3 overflow-x-auto px-gutter py-1.5 scrollbar-none lg:mx-0 lg:grid lg:grid-cols-6 lg:gap-5 lg:overflow-visible lg:px-0">
          {shown.map((entry) => (
            <li key={entry.id} className="w-33 flex-none snap-start lg:w-auto lg:min-w-0">
              <ShelfCard entry={entry} />
            </li>
          ))}
        </ul>
      ) : (
        <Group className="lg:w-[calc((100%-1.5rem)/3)]">
          <Row
            opens
            title={t('explore.openLine')}
            onClick={() => show({ ...FRESH, view: 'explore' })}
          />
        </Group>
      )}
    </Group>
  )
}
