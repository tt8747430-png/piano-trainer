import { Link } from '@tanstack/react-router'
import { Music, PencilLine } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import type { Listing } from '@/entities/piece'
import { StatusMessage, Toolbar, Button } from '@piano/ui'
import { PieceAbout, PieceCredits } from './PieceAbout'
import { PieceFacts } from './PieceFacts'
import { PieceHeader } from './PieceHeader'

export function ListingView({ listing }: { listing: Listing }) {
  const { t } = useTranslation('piece')
  return (
    <div className="flex flex-col gap-6 pb-4">
      <PieceHeader entry={listing} />
      <PieceFacts entry={listing} />
      <PieceCredits entry={listing} />
      <StatusMessage
        icon={Music}
        title={t('noChart.title')}
        description={t('noChart.description')}
      />
      <PieceAbout entry={listing} />
      <Toolbar at="page" label={t('writeChart')}>
        <Button
          icon={PencilLine}
          render={<Link to="/edit/$pieceId" params={{ pieceId: listing.id }} />}
          tone="primary"
        >
          {t('writeChart')}
        </Button>
      </Toolbar>
    </div>
  )
}
