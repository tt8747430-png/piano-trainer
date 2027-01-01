import { Link } from '@tanstack/react-router'
import { Music, Pencil } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Credits, entryTitles, shownCredits, type Listing } from '@/entities/piece'
import { ScreenHeader, StatusMessage, Toolbar, Button } from '@piano/ui'
import { useLocale } from '@piano/ui/lib'
import { PieceAbout } from './PieceAbout'
import { ListingFacts } from './ListingFacts'
import { SourceLine } from './SourceLine'

export function ListingView({ listing }: { listing: Listing }) {
  const { t } = useTranslation('piece')
  const credits = shownCredits(listing)
  return (
    <div className="flex flex-col gap-6 pb-4">
      <ScreenHeader title={entryTitles(listing, useLocale()).primary} back titleStyle="large" />
      <ListingFacts listing={listing} />
      {credits.length > 0 || listing.source ? (
        <div className="-mt-3 flex flex-col gap-1 text-muted-foreground">
          {credits.length > 0 ? <Credits credits={credits} /> : null}
          {listing.source ? <SourceLine source={listing.source} /> : null}
        </div>
      ) : null}
      <StatusMessage
        icon={Music}
        title={t('noChart.title')}
        description={t('noChart.description')}
      />
      <PieceAbout entry={listing} />
      <Toolbar at="page" label={t('writeChart')}>
        <Button
          icon={Pencil}
          render={<Link to="/edit/$pieceId" params={{ pieceId: listing.id }} />}
          tone="primary"
        >
          {t('writeChart')}
        </Button>
      </Toolbar>
    </div>
  )
}
