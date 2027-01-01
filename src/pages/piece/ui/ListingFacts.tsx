import { useLocale } from '@piano/ui/lib'
import { useTranslation } from 'react-i18next'
import { entryTitles, pieceKey, type Listing } from '@/entities/piece'
import { keyShown, plainMeter } from '@piano/music'
import { ScaleLink } from './PieceAbout'

export function ListingFacts({ listing }: { listing: Listing }) {
  const { t } = useTranslation(['piece', 'music'])
  const locale = useLocale()
  const { secondary } = entryTitles(listing, locale)
  return (
    <div className="-mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg text-muted-foreground">
      {secondary ? <p>{secondary}</p> : null}
      <dl className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <dt className="sr-only">{t('music:key.label')}</dt>
        <dd className="relative font-semibold text-foreground tabular-nums">
          <ScaleLink entry={listing}>{keyShown(pieceKey(listing), locale)}</ScaleLink>
        </dd>
        <dd aria-hidden>·</dd>
        <dt className="sr-only">{t('timeSignature')}</dt>
        <dd className="font-medium text-foreground tabular-nums">{plainMeter(listing.meter)}</dd>
      </dl>
    </div>
  )
}
