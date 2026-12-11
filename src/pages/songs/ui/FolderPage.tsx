import { Link, useParams, useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useLibraryLayout } from '@/entities/library'
import { ButtonLink, NotFound } from '@/shared/ui'
import { LibraryScreen } from './LibraryScreen'

export function FolderPage() {
  const { t } = useTranslation('common')
  const { folderId } = useParams({ from: '/shell/songs/folders/$folderId' })
  const search = useSearch({ from: '/shell/songs/folders/$folderId' })
  const folder = useLibraryLayout().folders.find((each) => each.id === folderId)
  if (!folder)
    return (
      <NotFound>
        <ButtonLink render={<Link to="/songs" />}>{t('notFound.toSongs')}</ButtonLink>
      </NotFound>
    )
  return <LibraryScreen key={folder.id} folder={folder} filter={search} inEdit={search.edit} />
}
