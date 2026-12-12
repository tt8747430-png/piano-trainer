import { useTranslation } from 'react-i18next'
import { isDegreePiece, usePiecesStoreApi, type Piece } from '@/entities/piece'
import { useTakesStoreApi } from '@/entities/take'
import { sayUndo } from '@/shared/ui'
import { deleteSong } from './delete-song'
import { duplicateSong } from './duplicate-song'

export function useDuplicateSong(piece: Piece | undefined, title: string): (() => void) | null {
  const { t } = useTranslation('piece')
  const pieces = usePiecesStoreApi()
  const takes = useTakesStoreApi()
  if (!piece || isDegreePiece(piece)) return null
  return () => {
    const copy = t('settings.copyTitle', { title })
    const id = duplicateSong(pieces, piece, copy)
    sayUndo(t('settings.duplicated', { title: copy }), () => deleteSong(pieces, takes, id))
  }
}
