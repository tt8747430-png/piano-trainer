import { useLocale } from '@piano/ui/lib'
import { SourceLine } from './SourceLine'
import { useTranslation } from 'react-i18next'
import {
  Credits,
  entryTitles,
  selectHasVersion,
  usePieces,
  type Piece,
  shownCredits,
} from '@/entities/piece'

export function PieceByline({ piece }: { piece: Piece }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const { secondary } = entryTitles(piece, locale)
  const hasVersion = usePieces((state) => selectHasVersion(state, piece.id))
  const lead = Boolean(secondary) || hasVersion
  if (!lead && !piece.credits && !piece.source) return null
  return (
    <div className="flex flex-col gap-1.5 text-muted-foreground">
      {lead ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-lg large-text:text-[6vw]/[1.25]">
          {secondary ? <p>{secondary}</p> : null}
          {hasVersion ? (
            <dl>
              <dt className="sr-only">{t('music')}</dt>
              <dd className="rounded-control bg-tint-yellow px-2.5 py-0.5 text-sm font-medium text-tint-yellow-text">
                {t('yourVersion')}
              </dd>
            </dl>
          ) : null}
        </div>
      ) : null}
      {shownCredits(piece).length > 0 ? <Credits credits={shownCredits(piece)} /> : null}
      {piece.source ? <SourceLine source={piece.source} /> : null}
    </div>
  )
}
