import { Link, useParams } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { useRepertoire } from '@/entities/piece'
import { PieceInversions } from '@/features/preferences'
import { StatusMessage, Button } from '@piano/ui'
import { ListingView } from './ListingView'
import { PieceView } from './PieceView'

export function PiecePage() {
  const { t } = useTranslation('common')
  const { pieceId } = useParams({ strict: false })
  const pieces = useRepertoire()
  const entry = pieceId === undefined ? undefined : pieces.entry(pieceId)
  if (!entry) {
    return (
      <StatusMessage
        look="screen"
        kind="missing"
        action={
          <Button tone="outline" size="large" render={<Link to="/songs" />}>
            {t('notFound.toSongs')}
          </Button>
        }
      />
    )
  }
  return entry.kind === 'listing' ? (
    <ListingView listing={entry} />
  ) : (
    <PieceInversions pieceId={entry.id}>
      <PieceView key={entry.id} piece={entry} />
    </PieceInversions>
  )
}
