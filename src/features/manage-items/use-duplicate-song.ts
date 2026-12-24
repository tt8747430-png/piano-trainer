import { useTranslation } from 'react-i18next'
import { isDegreePiece, musicOf, useSongsRepository, type Piece } from '@/entities/piece'
import { useRecordingsStoreApi } from '@/entities/recording'
import { useTakesStoreApi } from '@/entities/take'
import { sayUndo } from '@/shared/ui'
import { deleteSong } from './delete-song'

export function useDuplicateSong(piece: Piece | undefined, title: string): (() => void) | null {
  const { t } = useTranslation('piece')
  const songs = useSongsRepository()
  const takes = useTakesStoreApi()
  const recordings = useRecordingsStoreApi()
  const making = songs.making
  if (!piece || isDegreePiece(piece) || !making) return null
  return () => {
    const copy = t('settings.copyTitle', { title })
    const id = making.add({ title: copy, music: musicOf(piece) })
    sayUndo(t('settings.duplicated', { title: copy }), () =>
      deleteSong({ songs, takes, recordings }, id),
    )
  }
}
