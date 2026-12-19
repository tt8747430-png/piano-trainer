import { useTranslation } from 'react-i18next'
import { pieceStage } from '@/entities/course'
import { StageMark } from '@/entities/step'
import {
  entryTitles,
  pieceKey,
  selectHasVersion,
  TempoText,
  usePieces,
  type Entry,
} from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { keySymbol, printedSymbol } from '@/shared/lib/music'
import { ScaleLink } from './PieceAbout'

export function PieceFacts({ entry }: { entry: Entry }) {
  const { t } = useTranslation(['piece', 'music'])
  const locale = useLocale()
  const { secondary } = entryTitles(entry, locale)
  const stage = entry.kind === 'listing' ? undefined : pieceStage(entry.id)
  const hasVersion = usePieces((state) => selectHasVersion(state, entry.id))
  return (
    <div className="-mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-lg text-muted-foreground">
      {secondary ? <p>{secondary}</p> : null}
      <dl className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <dt className="sr-only">{t('music:key.label')}</dt>
        <dd className="relative font-display font-semibold text-foreground tabular-nums">
          <ScaleLink entry={entry}>{printedSymbol(keySymbol(pieceKey(entry)))}</ScaleLink>
        </dd>
        <dd aria-hidden>·</dd>
        <dt className="sr-only">{t('timeSignature')}</dt>
        <dd className="font-medium text-foreground tabular-nums">{entry.meter}</dd>
        {entry.kind === 'listing' ? null : (
          <>
            <dd aria-hidden>·</dd>
            <dt className="sr-only">{t('tempo')}</dt>
            <dd className="font-medium text-foreground tabular-nums">
              <TempoText piece={entry} />
            </dd>
          </>
        )}
        {hasVersion ? (
          <>
            <dt className="sr-only">{t('music')}</dt>
            <dd className="ms-1 rounded-pill bg-paint-yellow px-2.5 py-0.5 text-sm font-medium text-on-paint-yellow">
              {t('yourVersion')}
            </dd>
          </>
        ) : null}
      </dl>
      {stage ? <StageMark stage={stage} /> : null}
    </div>
  )
}
