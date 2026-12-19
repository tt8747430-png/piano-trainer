import { Link, useParams } from '@tanstack/react-router'
import { RotateCcw } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { folderArchive, useFolderName, useLibraryLayout } from '@/entities/library'
import { useLibraryActs } from '@/features/manage-items'
import { BackButton, ButtonLink, NotFound } from '@/shared/ui'
import { ArchiveEmpty } from './ArchiveEmpty'
import { ShelfList, type ShelfItem } from './ShelfList'

export function FolderArchivedPage() {
  const { t } = useTranslation('songs')
  const { folderId } = useParams({ from: '/shell/songs/folders/$folderId/archived' })
  const layout = useLibraryLayout()
  const nameOf = useFolderName()
  const acts = useLibraryActs()
  const folder = layout.folders.find((each) => each.id === folderId)
  if (!folder)
    return (
      <NotFound>
        <ButtonLink render={<Link to="/songs" />}>{t('title')}</ButtonLink>
      </NotFound>
    )
  const songs = folderArchive(layout, folder.id)
  const items: ShelfItem[] = songs.map((entry) => ({
    key: `song:${entry.id}`,
    entry,
    at: entry.at,
    actions: [
      {
        key: 'restore',
        label: t('shelf.restore'),
        icon: RotateCcw,
        onSelect: () => acts.restore([entry.id]),
      },
    ],
  }))
  return (
    <ShelfList
      title={t('playlist.archived')}
      back={<BackButton label={t('playlist.up', { name: nameOf(folder) })} />}
      when={t('table.archived')}
      search={t('archive.search')}
      items={items}
      count={t('playlist.songCount', { count: items.length })}
      empty={<ArchiveEmpty />}
      acts={{
        restoreIcon: RotateCcw,
        restore: (keys) =>
          acts.restore(
            songs.filter((entry) => keys.includes(`song:${entry.id}`)).map((entry) => entry.id),
          ),
      }}
    />
  )
}
