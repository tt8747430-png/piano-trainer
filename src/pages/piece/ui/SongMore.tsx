import { useNavigate } from '@tanstack/react-router'
import { Pencil, Settings } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Piece } from '@/entities/piece'
import { useSongActions } from '@/features/manage-items'
import { ActionMenu } from '@piano/ui'

export function SongMore({ piece, onSettings }: { piece: Piece; onSettings: () => void }) {
  const { t } = useTranslation('piece')
  const navigate = useNavigate()
  const library = useSongActions(piece)
  const placing = piece.kind === 'study' ? [] : library.actions
  return (
    <>
      <ActionMenu
        label={t('more')}
        actions={[
          {
            key: 'edit',
            label: t('editScore'),
            icon: Pencil,
            onSelect: () => void navigate({ to: '/edit/$pieceId', params: { pieceId: piece.id } }),
          },
          ...placing.filter((each) => each.key === 'move'),
          {
            key: 'settings',
            label: t('settings.open'),
            icon: Settings,
            onSelect: onSettings,
          },
          ...placing.filter((each) => each.key !== 'move'),
        ]}
      />
      {library.sheet}
    </>
  )
}
