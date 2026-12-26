import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { useGroupsData, useKeepSharesCurrent } from '@/features/share'
import { useImportInto } from '../model/use-import-into'
import { LAPTOP, useMediaQuery, useSetSearch } from '@/shared/lib'
import { Group, Row, ScreenHeader, SearchField } from '@/shared/ui'
import type { SongsHome } from '../model/explore-view'
import { NO_FILTER } from '../model/songs-filter'
import { useLibraryPage } from '../model/use-library-page'
import { AllSongsShelf } from './AllSongsShelf'
import { ExploreShelf } from './ExploreShelf'
import { LibraryDialogs } from './LibraryDialogs'
import { LibraryEmpty } from './LibraryEmpty'
import { LibraryScreen } from './LibraryScreen'
import { NewActions } from './NewActions'
import { Playlists } from './Playlists'
import { SongsFound } from './SongsFound'

const LATEST = { sort: 'played', direction: 'descending' } as const

export function SongsOverview() {
  const { q, key } = useSearch({ from: '/shell/songs' })
  const laptop = useMediaQuery(LAPTOP)
  return laptop ? (
    <LibraryScreen playlist={null} filter={{ q, key }} all="all" />
  ) : (
    <SongsPhone q={q} />
  )
}

function SongsPhone({ q }: { q: string }) {
  const { t } = useTranslation(['songs', 'common'])
  const show = useSetSearch<SongsHome>()
  const query = q.trim()
  const page = useLibraryPage(null, { ...NO_FILTER, q })
  const recent = useLibraryPage(null, NO_FILTER, { tree: true, order: LATEST })
  const layout = useLibraryLayout()
  const groups = useGroupsData()
  useKeepSharesCurrent(groups.data, groups.reload)
  const songImport = useImportInto(null)
  const empty = !query && page.view.playlists.length === 0 && page.view.scope.length === 0
  const search = empty ? null : (
    <SearchField
      value={q}
      onChange={(next) => show({ q: next })}
      label={t('all.search')}
      screen={t('title')}
    />
  )
  return (
    <div className="flex flex-col gap-4 pb-24">
      <ScreenHeader
        title={t('title')}
        large
        tools={<NewActions page={page} playlist={null} onImport={songImport.choose} />}
      />
      {search ? <div className="-mt-2">{search}</div> : null}
      {query ? (
        <SongsFound page={page} query={query} onClear={() => show({ q: '' })} />
      ) : empty ? (
        <div className="flex flex-col gap-7">
          <LibraryEmpty page={page} place="home" filter={NO_FILTER} onClear={() => undefined} />
          <ExploreShelf />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-7">
          <AllSongsShelf songs={recent.view.groups.flatMap((group) => group.entries)} />
          <Group level="section" surface="bare" title={t('playlist.list')}>
            <Playlists page={page} />
          </Group>
          <div className="card overflow-hidden">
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
          </div>
          <ExploreShelf />
        </div>
      )}
      <LibraryDialogs page={page} playlist={null} />
      {songImport.view}
    </div>
  )
}
