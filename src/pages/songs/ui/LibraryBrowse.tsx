import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useFolderName } from '@/entities/library'
import { flipped } from '@/shared/lib'
import { FolderRow, LibraryRows, SongRow } from '@/widgets/collection'
import { folderKey, songKey, type LibraryPage } from '../model/use-library-page'
import { folderActions, songActions } from './row-actions'
import { FilteredNotice, type Fold, Group, ShowAll } from '@/shared/ui'

const FOLDED = 10

export function LibraryBrowse({
  page,
  moreFolders,
  noFolders = false,
  foldersOnly = false,
  onClear,
}: {
  page: LibraryPage
  moreFolders?: ReactNode
  noFolders?: boolean
  foldersOnly?: boolean
  onClear: () => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const nameOf = useFolderName()
  const { view } = page
  const [unfolded, setUnfolded] = useState(false)
  const headed = view.groups.some((group) => group.key === 'all')
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set())
  const fold = (key: string): Fold => ({
    open: !folded.has(key),
    toggle: () => setFolded((now) => flipped(now, key)),
  })
  const folderRows = (
    <LibraryRows>
      {view.folders.map(({ folder, ...holds }) => (
        <FolderRow
          key={folder.id}
          folder={folder}
          holds={holds}
          actions={folderActions(folder, nameOf(folder), page, t)}
          onSelect={() => page.select.start(folderKey(folder.id))}
        />
      ))}
      {moreFolders}
    </LibraryRows>
  )
  return (
    <>
      <div className="flex flex-col gap-6">
        <FilteredNotice shown={view.shown} hidden={view.hidden} onClear={onClear} />
        {noFolders ? null : view.folders.length > 0 || moreFolders ? (
          headed ? (
            <Group
              level="section"
              surface="bare"
              title={t('playlist.list')}
              count={view.folders.length}
              fold={fold('folders')}
            >
              {folderRows}
            </Group>
          ) : (
            <section aria-label={t('playlist.list')}>{folderRows}</section>
          )
        ) : null}
        {(foldersOnly ? [] : view.groups).map((group) => {
          if (group.entries.length === 0) return null
          const folds = group.key === 'all' && !unfolded && group.entries.length > FOLDED
          const rows = (
            <>
              <LibraryRows>
                {(folds ? group.entries.slice(0, FOLDED) : group.entries).map((entry) => (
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
