import { useFolderName, type ShelvedFolder } from '@/entities/library'
import { entryTitles, useRepertoire } from '@/entities/piece'
import type { FolderShare } from '@/shared/api/groups'
import { useLocale } from '@/shared/i18n'
import { folderShareOf } from './folder-share'

export function useFolderShare(): (folder: ShelvedFolder) => FolderShare {
  const nameOf = useFolderName()
  const repertoire = useRepertoire()
  const locale = useLocale()
  return (folder) =>
    folderShareOf(
      folder,
      nameOf(folder),
      (id) => {
        const entry = repertoire.entry(id)
        return entry && entry.kind !== 'listing' ? entry : undefined
      },
      (piece) => entryTitles(piece, locale).primary,
    )
}
