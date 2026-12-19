import { Link } from '@tanstack/react-router'
import { Search, SearchX } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName } from '@/entities/library'
import { useSetSearch } from '@/shared/lib'
import { Group, OpensMark, Said } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { PlaylistFace } from '@/widgets/collection'
import type { SongsHome } from '../model/explore-view'
import type { LibraryPage } from '../model/use-library-page'
import { LibraryBrowse } from './LibraryBrowse'
import { LibrarySelect } from './LibrarySelect'
import { SelectionBar } from './SelectionBar'
import { FRESH } from './songs-fresh'

const ROW =
  'card flex min-h-14 min-w-0 items-center gap-3 py-2 pr-3 pl-4 text-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted'

export function SongsFound({
  page,
  query,
  onClear,
}: {
  page: LibraryPage
  query: string
  onClear: () => void
}) {
  const { t } = useTranslation('songs')
  const show = useSetSearch<SongsHome>()
  const nameOf = usePlaylistName()
  const wanted = query.toLocaleLowerCase()
  const playlists = page.view.playlists.filter(({ playlist }) =>
    nameOf(playlist).toLocaleLowerCase().includes(wanted),
  )
  const songs = page.view.groups.some((group) => group.entries.length > 0)
  return (
    <div className="flex flex-col gap-6">
      {!songs && playlists.length === 0 ? (
        <Said
          quiet
          icon={SearchX}
          title={t('found.none', { query })}
          description={t('found.noneLine')}
          action={<Button onClick={onClear}>{t('found.clear')}</Button>}
        />
      ) : null}
      {songs ? (
        <Group level="section" surface="bare" title={t('found.songs')}>
          {page.select.on ? (
            <LibrarySelect page={page} playlist={null}>
              <SelectionBar page={page} playlist={null} />
            </LibrarySelect>
          ) : (
            <LibraryBrowse page={page} noPlaylists onClear={onClear} />
          )}
        </Group>
      ) : null}
      {playlists.length > 0 ? (
        <Group level="section" surface="bare" title={t('playlist.list')}>
          <ul className="grid gap-3 lg:grid-cols-3">
            {playlists.map(({ playlist, ...holds }) => (
              <li key={playlist.id} className="flex min-w-0">
                <Link
                  to="/songs/playlists/$playlistId"
                  params={{ playlistId: playlist.id }}
                  className={`${ROW} flex-1`}
                >
                  <PlaylistFace playlist={playlist} holds={holds} />
                  <OpensMark />
                </Link>
              </li>
            ))}
          </ul>
        </Group>
      ) : null}
      <Group level="section" surface="bare" title={t('found.inExplore')}>
        <button
          type="button"
          onClick={() => show({ ...FRESH, view: 'explore', q: query })}
          className={`${ROW} text-left lg:w-[calc((100%-1.5rem)/3)]`}
        >
          <Search aria-hidden className="size-5 shrink-0 text-muted-foreground" />
          <span className="min-w-0 flex-1 truncate text-base font-semibold">
            {t('found.searchExplore', { query })}
          </span>
          <OpensMark />
        </button>
      </Group>
    </div>
  )
}
