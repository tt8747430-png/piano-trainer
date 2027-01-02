import { useNavigate } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { placeIn, useLibraryLayout } from '@/entities/library'
import type { Piece } from '@/entities/piece'
import { songActions, useSongActions } from '@/features/manage-items'
import { ActionMenu } from '@piano/ui'

export function SongMore({ piece, onSettings }: { piece: Piece; onSettings: () => void }) {
  const { t } = useTranslation(['songs', 'common', 'piece'])
  const navigate = useNavigate()
  const library = useSongActions(piece)
  const trashed = placeIn(useLibraryLayout(), piece.id) === 'trashed'
  return (
    <>
      <ActionMenu
        label={t('piece:more')}
        actions={songActions(
          {
            ...(piece.kind === 'study' ? {} : library.acts),
            edit:
              !trashed &&
              (() => void navigate({ to: '/edit/$pieceId', params: { pieceId: piece.id } })),
            settings: !trashed && onSettings,
          },
          t,
        )}
      />
      {library.sheet}
    </>
  )
}
