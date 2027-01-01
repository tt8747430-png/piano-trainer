import { useCallback } from 'react'
import { useLocale } from '@piano/ui/lib'
import { songCollections } from '@/entities/piece/@x/library'
import { localText } from '@/shared/i18n'
import type { CollectionId } from '../model/collection'

interface NamedPlaylist {
  readonly id: CollectionId
  readonly name?: string | undefined
}

const collectionName = ({ id }: NamedPlaylist) =>
  songCollections().find((each) => each.id === id)?.name

export function usePlaylistName(): (playlist: NamedPlaylist) => string {
  const locale = useLocale()
  return useCallback(
    (playlist) => {
      if (playlist.name) return playlist.name
      const name = collectionName(playlist)
      return name ? localText(name, locale) : playlist.id
    },
    [locale],
  )
}

export function playlistNames(playlist: NamedPlaylist): readonly string[] {
  if (playlist.name) return [playlist.name]
  const name = collectionName(playlist)
  return name ? [name.en, name.ru] : []
}
