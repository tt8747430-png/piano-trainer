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
import { deleteTrashed } from '@/features/manage-items'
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
  return async (ids: readonly PieceId[]): Promise<boolean> => {
    const count = ids.length
    const whole = count === library.getState().trash.length && count > 1
    const [only] = ids
    const entry = count === 1 && only ? repertoire.entry(only) : undefined
    const yes = await confirm(
      whole
        ? {
            title: t('trash.emptying.title'),
            body: t('trash.emptying.body', { count }),
            action: t('trash.emptying.confirm'),
          }
        : {
            title: entry
              ? t('trash.deletingOne.title', { title: entryTitles(entry, locale).primary })
              : t('trash.deletingMany.title', { count }),
            body: entry ? t('trash.deletingOne.body') : t('trash.deletingMany.body'),
            action: t('common:item.delete'),
          },
    )
    if (!yes) return false
    deleteTrashed({ library, songs, takes, recordings }, libraryCatalog(editableSongs(songs)), ids)
    if (whole) say(t('trash.emptied'))
    return true
  }
}
