import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { usePlaylistName } from '@/entities/library'
import { createVisitState, flipped } from '@/shared/lib'
import { PlaylistRow, LibraryRows, SongRow } from '@/widgets/collection'
import { useFirstRows } from '../model/use-first-rows'
import { playlistKey, songKey, type LibraryPage } from '../model/use-library-page'
import { playlistActions, songActions } from './row-actions'
import { type Fold, Group, ShowAll } from '@/shared/ui'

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
  const headed = view.groups.some((group) => group.key === 'all')
  const [folded, setFolded] = useFolded('folded', NONE)
  const fold = (key: string): Fold => ({
    open: !folded.has(key),
    toggle: () => setFolded(flipped(folded, key)),
  })
  const playlistRows = (
    <LibraryRows>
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
    </LibraryRows>
  )
  return (
    <>
      <div className="flex flex-col gap-6">
        {noPlaylists ? null : view.playlists.length > 0 || morePlaylists ? (
          headed ? (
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
        {(playlistsOnly ? [] : view.groups).map((group) => {
          if (group.entries.length === 0) return null
          const folds = group.key === 'all' && !unfolded && group.entries.length > FOLDED
          const rows = (
            <>
              <LibraryRows>
                {firstRows(folds ? group.entries.slice(0, FOLDED) : group.entries).map((entry) => (
                  <SongRow
                    key={entry.id}
                    entry={entry}
                    actions={songActions(entry, page, t)}
                    onSelect={() => page.select.start(songKey(entry.id))}
                  />
                ))}
              </LibraryRows>
              {folds ? (
                <ShowAll
                  label={t('library.showAll', { count: group.entries.length })}
                  onClick={() => setUnfolded(true)}
                />
              ) : null}
            </>
          )
          return group.heading ? (
            <Group
              key={group.key}
              level="section"
              surface="bare"
              title={group.heading}
              count={group.entries.length}
              fold={fold(group.key)}
            >
              {rows}
            </Group>
          ) : (
            <section key={group.key} aria-label={t('title')} className="flex flex-col gap-3">
              {rows}
            </section>
          )
        })}
      </div>
    </>
  )
}
