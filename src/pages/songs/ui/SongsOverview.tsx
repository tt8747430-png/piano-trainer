import { useId } from 'react'
import { Link, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { useImportInto } from '../model/use-import-into'
import { LAPTOP, useMediaQuery, useSetSearch } from '@/shared/lib'
import { RowLink, ScreenHeader, SearchField, SectionHead } from '@/shared/ui'
import type { SongsHome } from '../model/explore-view'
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
  const { q } = useSearch({ from: '/shell/songs' })
  const laptop = useMediaQuery(LAPTOP)
  return laptop ? <LibraryScreen folder={null} filter={{ q }} all="all" /> : <SongsPhone q={q} />
}

function SongsPhone({ q }: { q: string }) {
  const { t } = useTranslation(['songs', 'common'])
  const songsPlaylistsId = useId()
  const show = useSetSearch<SongsHome>()
  const query = q.trim()
  const page = useLibraryPage(null, { q })
  const recent = useLibraryPage(null, { q: '' }, { tree: true, order: LATEST })
  const layout = useLibraryLayout()
  const songImport = useImportInto(null)
  const empty = !query && page.view.folders.length === 0 && page.view.scope.length === 0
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
      <ScreenHeader title={t('title')} large />
      {search ? <div className="-mt-2">{search}</div> : null}
      {query ? (
        <SongsFound page={page} query={query} onClear={() => show({ q: '' })} />
      ) : empty ? (
        <div className="flex flex-col gap-7">
          <LibraryEmpty page={page} place="home" filter={{ q: '' }} onClear={() => undefined} />
          <ExploreShelf />
        </div>
      ) : (
        <div className="mt-4 flex flex-col gap-7">
          <AllSongsShelf songs={recent.view.groups.flatMap((group) => group.entries)} />
          <section aria-labelledby={songsPlaylistsId} className="flex flex-col gap-3">
            <SectionHead id={songsPlaylistsId} title={t('folder.list')} />
            <Playlists page={page} />
          </section>
          <div className="card overflow-hidden">
            <RowLink
              render={<Link to="/songs/archive" />}
              title={t('archive.title')}
              value={String(layout.archive.length)}
            />
            <RowLink
              render={<Link to="/songs/trash" />}
              title={t('trash.title')}
              value={String(layout.trash.length)}
            />
          </div>
          <ExploreShelf />
        </div>
      )}
      <NewActions page={page} folder={null} onImport={songImport.choose} />
      <LibraryDialogs page={page} folder={null} />
      {songImport.view}
    </div>
  )
}
