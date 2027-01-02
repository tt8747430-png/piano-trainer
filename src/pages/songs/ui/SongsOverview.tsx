import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { useGroupsData, useKeepSharesCurrent } from '@/features/share'
import { useImportInto } from '../model/use-import-into'
import { LAPTOP, TABLET, useHeldWhile, useMediaQuery } from '@piano/ui/lib'
import { useSetSearch } from '@/shared/lib'
import { Group, Row, SearchBox, ScreenHeader } from '@piano/ui'
import type { SongsHome } from '../model/explore-view'
import { NO_FILTER } from '../model/songs-filter'
import { useLibraryPage, usePending } from '../model/use-library-page'
import { useLibraryView } from '../model/use-library-view'
import { AllSongsShelf } from './AllSongsShelf'
import { ExploreShelf } from './ExploreShelf'
import { LibraryHeader } from './LibraryHeader'
import { LibraryDialogs } from './LibraryDialogs'
import { SongLibraryEmpty } from './SongLibraryEmpty'
import { LibraryScreen } from './LibraryScreen'
import { NewActions } from './NewActions'
import { PlaylistShelf } from './PlaylistShelf'
import { SongsFound } from './SongsFound'

const LATEST = { sort: 'played', direction: 'descending' } as const

export function SongsOverview() {
  const { q, key } = useSearch({ from: '/shell/songs' })
  const window = usePending()
  const laptop = useHeldWhile(window[0] !== null, useMediaQuery(LAPTOP))
  const songImport = useImportInto(null)
  return (
    <>
      {laptop ? (
        <LibraryScreen
          playlist={null}
          filter={{ q, key }}
          all="all"
          window={window}
          songImport={songImport}
        />
      ) : (
        <SongsPhone q={q} window={window} onImport={songImport.choose} />
      )}
      {songImport.view}
    </>
  )
}

function SongsPhone({
  q,
  window,
  onImport,
}: {
  q: string
  window: ReturnType<typeof usePending>
  onImport: () => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const tablet = useMediaQuery(TABLET)
  const show = useSetSearch<SongsHome>()
  const find = (next: string) => {
    if (!next.trim()) page.select.exit()
    show({ q: next })
  }
  const query = q.trim()
  const page = useLibraryPage(null, { ...NO_FILTER, q }, { window })
  const recent = useLibraryView(null, NO_FILTER, { lists: 'songs', order: LATEST })
  const layout = useLibraryLayout()
  const groups = useGroupsData()
  useKeepSharesCurrent(groups.data, groups.reload)
  const empty = !query && page.view.playlists.length === 0 && page.view.scope.length === 0
  const search = empty ? null : (
    <SearchBox value={q} onChange={find} label={t('all.search')} screen={t('title')} />
  )
  return (
    <div className="flex flex-col gap-4 pb-24 print:pb-0">
      {page.select.on ? (
        <LibraryHeader page={page} playlist={null} />
      ) : (
        <ScreenHeader
          title={t('title')}
          titleStyle="large"
          tools={<NewActions page={page} playlist={null} onImport={onImport} />}
        />
      )}
      {search ? <div className="-mt-2">{search}</div> : null}
      {query ? (
        <SongsFound page={page} query={query} onClear={() => find('')} />
      ) : empty ? (
        <div className="flex flex-col gap-8">
          <SongLibraryEmpty page={page} place="home" filter={NO_FILTER} onClear={() => undefined} />
          <ExploreShelf />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-8">
          <AllSongsShelf songs={recent.view.songs} />
          <PlaylistShelf look={tablet ? 'grid' : 'rows'} />
          <Group>
            <Row
              as="link"
              render={<Link to="/songs/archive" />}
              title={t('archive.title')}
              value={String(layout.archive.length)}
            />
            <Row
              as="link"
              render={<Link to="/songs/trash" />}
              title={t('trash.title')}
              value={String(layout.trash.length)}
            />
          </Group>
          <ExploreShelf />
        </div>
      )}
      <LibraryDialogs page={page} playlist={null} />
    </div>
  )
}
