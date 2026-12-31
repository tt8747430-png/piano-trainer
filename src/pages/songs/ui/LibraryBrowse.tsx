import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName } from '@/entities/library'
import { createVisitState, flipped } from '@/shared/lib'
import { PlaylistRow, SongRow } from '@/widgets/collection'
import { useFirstRows } from '../model/use-first-rows'
import { playlistKey, songKey, type LibraryPage } from '../model/use-library-page'
import { playlistActions, songActions } from './row-actions'
import { type Fold, Group } from '@piano/ui'

const FOLDED = 10
const NONE: ReadonlySet<string> = new Set()

const useOpened = createVisitState<boolean>()
const useFolded = createVisitState<ReadonlySet<string>>()

export function LibraryBrowse({
  page,
  morePlaylists,
  noPlaylists = false,
  playlistsOnly = false,
}: {
  page: LibraryPage
  morePlaylists?: ReactNode
  noPlaylists?: boolean
  playlistsOnly?: boolean
}) {
  const { t } = useTranslation(['songs', 'common'])
  const nameOf = usePlaylistName()
  const { view } = page
  const firstRows = useFirstRows()
  const [unfolded, setUnfolded] = useOpened('all', false)
  const folds = view.whole && !unfolded && view.songs.length > FOLDED
  const [folded, setFolded] = useFolded('folded', NONE)
  const fold = (key: string): Fold => ({
    open: !folded.has(key),
    toggle: () => setFolded(flipped(folded, key)),
  })
  const playlistRows = (
    <Group list>
      {view.playlists.map(({ playlist, ...holds }) => (
        <PlaylistRow
          key={playlist.id}
          playlist={playlist}
          holds={holds}
          actions={playlistActions(playlist, nameOf(playlist), page, t)}
          onSelect={() => page.select.start(playlistKey(playlist.id))}
        />
      ))}
      {morePlaylists}
    </Group>
  )
  return (
    <>
      <div className="flex flex-col gap-6">
        {noPlaylists ? null : view.playlists.length > 0 || morePlaylists ? (
          view.whole ? (
            <Group
              level="section"
              surface="bare"
              title={t('playlist.list')}
              count={view.playlists.length}
              fold={fold('playlists')}
            >
              {playlistRows}
            </Group>
          ) : (
            <section aria-label={t('playlist.list')}>{playlistRows}</section>
          )
        ) : null}
        {playlistsOnly || view.songs.length === 0 ? null : (
          <Group
            level="section"
            surface="bare"
            title={view.whole ? t('table.songs') : null}
            label={t('title')}
            {...(view.whole ? { count: view.songs.length, fold: fold('all') } : {})}
            more={
              folds
                ? {
                    label: t('library.showAll', { count: view.songs.length }),
                    onClick: () => setUnfolded(true),
                  }
                : undefined
            }
          >
            <Group list>
              {firstRows(folds ? view.songs.slice(0, FOLDED) : view.songs).map((entry) => (
                <SongRow
                  key={entry.id}
                  entry={entry}
                  place={page.placeOf(entry.id)}
                  actions={songActions(entry, page, t)}
                  onSelect={() => page.select.start(songKey(entry.id))}
                />
              ))}
            </Group>
          </Group>
        )}
      </div>
    </>
  )
}
