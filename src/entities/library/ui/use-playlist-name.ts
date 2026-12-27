import { useLocale } from '@piano/ui/lib'
import { songCollections } from '@/entities/piece/@x/library'
import { localText } from '@/shared/i18n'
import type { CollectionId } from '../model/collection'

export function usePlaylistName(): (playlist: {
  id: CollectionId
  name?: string | undefined
}) => string {
  const locale = useLocale()
  return ({ id, name }) => {
    if (name) return name
    const collection = songCollections().find((each) => each.id === id)
    return collection ? localText(collection.name, locale) : id
  }
}
