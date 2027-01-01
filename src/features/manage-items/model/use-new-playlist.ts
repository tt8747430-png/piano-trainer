import { useTranslation } from 'react-i18next'
import {
  PLAYLIST_NAME_MAX,
  useCollectionMaking,
  useLibraryLayout,
  usePlaylistName,
  type CollectionId,
} from '@/entities/library'
import { nextName } from '@/shared/lib'
import { askName } from '@piano/ui'
import { COVER_PAINTS } from '@piano/ui/music'

export function useNewPlaylist() {
  const { t } = useTranslation('songs')
  const making = useCollectionMaking('songs')
  const { playlists } = useLibraryLayout()
  const nameOf = usePlaylistName()
  return (parent: CollectionId | null, onMade: (id: CollectionId) => void) => {
    const suggestion = nextName(t('playlist.baseName'), playlists.map(nameOf))
    const look = {
      picture: 'music',
      paint: COVER_PAINTS[playlists.length % COVER_PAINTS.length] ?? 'sand',
    } as const
    askName({
      title: t('playlist.new'),
      label: t('playlist.name'),
      action: t('playlist.create'),
      placeholder: suggestion,
      maxLength: PLAYLIST_NAME_MAX,
      optional: true,
      save: (name) => {
        const id = making?.create({ name: name || suggestion, look, parent })
        if (!id) return t('playlist.full')
        onMade(id)
        return null
      },
    })
  }
}
