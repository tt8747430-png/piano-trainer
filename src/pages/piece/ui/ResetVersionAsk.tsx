import type { RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { usePiecesStoreApi, type PieceId } from '@/entities/piece'
import { resetVersion } from '@/features/edit-score'
import { ConfirmDialog } from '@/shared/ui'
import { elementIn } from '@/shared/lib'

export function ResetVersionAsk({
  piece,
  open,
  onOpenChange,
  returnTo,
}: {
  piece: { readonly id: PieceId; readonly title: string }
  open: boolean
  onOpenChange: (open: boolean) => void
  returnTo: RefObject<HTMLElement | null>
}) {
  const { t } = useTranslation('piece')
  const store = usePiecesStoreApi()
  return (
    <ConfirmDialog
      open={open}
      onOpenChange={onOpenChange}
      title={t('resetting.title', { title: piece.title })}
      body={t('resetting.says')}
      cancel={t('resetting.cancel')}
      action={t('resetting.confirm')}
      onConfirm={() => resetVersion(store, piece.id)}
      finalFocus={() => elementIn(returnTo.current, 'button', HTMLElement) ?? true}
    />
  )
}
