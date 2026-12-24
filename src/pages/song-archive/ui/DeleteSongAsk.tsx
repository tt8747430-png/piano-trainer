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
import { useLocale } from '@/shared/i18n'
import { ConfirmDialog } from '@/shared/ui'

export function DeleteSongAsk({
  songs,
  count,
  onOpenChange,
  onDeleted,
}: {
  songs: readonly PieceId[] | 'all' | null
  count: number
  onOpenChange: (open: boolean) => void
  onDeleted?: () => void
}) {
  const { t } = useTranslation('songs')
  const locale = useLocale()
  const library = useLibraryStoreApi()
  const repository = useSongsRepository()
  const takes = useTakesStoreApi()
  const recordings = useRecordingsStoreApi()
  const repertoire = useRepertoire()
  const all = songs === 'all'
  const one = songs !== null && !all && songs.length === 1 ? songs[0] : undefined
  const entry = one ? repertoire.entry(one) : undefined
  return (
    <ConfirmDialog
      open={songs !== null}
      onOpenChange={onOpenChange}
      title={
        all
          ? t('trash.emptying.title')
          : entry
            ? t('trash.deletingOne.title', { title: entryTitles(entry, locale).primary })
            : t('trash.deletingMany.title', { count: songs?.length ?? 0 })
      }
      body={
        all
          ? t('trash.emptying.body', { count })
          : entry
            ? t('trash.deletingOne.body')
            : t('trash.deletingMany.body')
      }
      action={all ? t('trash.emptying.confirm') : t('trash.deletingOne.confirm')}
      cancel={t('trash.cancel')}
      onConfirm={() => {
        if (songs === null) return
        emptyTrash(
          { library, songs: repository, takes, recordings },
          libraryCatalog(editableSongs(repository)),
          all ? undefined : songs,
        )
        onDeleted?.()
      }}
    />
  )
}
