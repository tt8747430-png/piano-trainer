import { useTranslation } from 'react-i18next'
import { libraryCatalog, useLibraryStoreApi } from '@/entities/library'
import {
  editableSongs,
  entryTitles,
  useRepertoire,
  useSongsRepository,
  type PieceId,
} from '@/entities/piece'
import { useRecordingsStoreApi } from '@/entities/recording'
import { useTakesStoreApi } from '@/entities/take'
import { emptyTrash } from '@/features/manage-items'
import { confirm, say } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'

export function useDeleteForGood() {
  const { t } = useTranslation(['songs', 'common'])
  const locale = useLocale()
  const library = useLibraryStoreApi()
  const songs = useSongsRepository()
  const takes = useTakesStoreApi()
  const recordings = useRecordingsStoreApi()
  const repertoire = useRepertoire()
  const remove = (ids?: readonly PieceId[]) =>
    emptyTrash({ library, songs, takes, recordings }, libraryCatalog(editableSongs(songs)), ids)
  return {
    all: async (count: number) => {
      const yes = await confirm({
        title: t('trash.emptying.title'),
        body: t('trash.emptying.body', { count }),
        action: t('trash.emptying.confirm'),
        cancel: t('trash.cancel'),
      })
      if (!yes) return false
      remove()
      say(t('trash.emptied'))
      return true
    },
    some: async (ids: readonly PieceId[]) => {
      const [only] = ids
      const entry = ids.length === 1 && only ? repertoire.entry(only) : undefined
      const yes = await confirm({
        title: entry
          ? t('trash.deletingOne.title', { title: entryTitles(entry, locale).primary })
          : t('trash.deletingMany.title', { count: ids.length }),
        body: entry ? t('trash.deletingOne.body') : t('trash.deletingMany.body'),
        action: t('common:item.delete'),
        cancel: t('trash.cancel'),
      })
      if (yes) remove(ids)
      return yes
    },
  }
}
