import { FileUp, Library, ListPlus, Music, Mic } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { CollectionId } from '@/entities/library'
import { NewDial, NewMenu, type MenuAction } from '@/shared/ui'
import type { LibraryPage } from '../model/use-library-page'

interface Where {
  page: LibraryPage
  playlist: CollectionId | null
  onImport: () => void
}

function useNewActions({ page, playlist, onImport }: Where): readonly MenuAction[] {
  const { t } = useTranslation('songs')
  return [
    ...(playlist !== null && page.may('moveIn')
      ? [
          {
            key: 'from-library',
            label: t('playlist.addSongs'),
            icon: Library,
            onSelect: () => page.open({ kind: 'add-songs', to: playlist }),
          },
        ]
      : []),
    ...(page.may('addSong')
      ? [
          {
            key: 'song',
            label: t('newSong'),
            icon: Music,
            onSelect: () => page.open({ kind: 'new-song' }),
          },
          {
            key: 'record',
            label: t('recordSong'),
            icon: Mic,
            onSelect: () => page.open({ kind: 'new-song', record: true }),
          },
        ]
      : []),
    ...(page.may('importSong')
      ? [{ key: 'import', label: t('import.action'), icon: FileUp, onSelect: onImport }]
      : []),
    ...(page.may('addPlaylist')
      ? [
          {
            key: 'playlist',
            label: t('playlist.new'),
            icon: ListPlus,
            onSelect: () =>
              page.open({ kind: 'playlist', target: { kind: 'new', parent: playlist } }),
          },
        ]
      : []),
  ]
}

export function NewActions(where: Where) {
  const { t } = useTranslation('songs')
  const actions = useNewActions(where)
  return (
    <>
      <NewDial label={t('new')} actions={actions} />
      <NewMenu label={t('new')} actions={actions} />
    </>
  )
}
