import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { titled, useSetSearch } from '@/shared/lib'
import { Group, Row, Shelf, ShelfItem } from '@piano/ui'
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
      <span className="line-clamp-3 text-sm leading-tight font-semibold wrap-break-word">
        {entry.title}
      </span>
      <span className="line-clamp-2 text-sm leading-tight text-muted-foreground">{author}</span>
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
        <Shelf laptop="six">
          {shown.map((entry) => (
            <ShelfItem key={entry.id} className="w-33 lg:w-auto lg:min-w-0">
              <ShelfCard entry={entry} />
            </ShelfItem>
          ))}
        </Shelf>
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
