import { useLocale } from '@piano/ui/lib'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { asChartPiece, entryTitles, isDegreePiece, type Piece } from '@/entities/piece'
import { WrittenMusic } from './WrittenMusic'

const OPENING_BARS = 8

export function PieceFirstPage({ piece }: { piece: Piece }) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const written = useMemo(() => (isDegreePiece(piece) ? asChartPiece(piece) : piece), [piece])
  return (
    <figure
      role="img"
      aria-label={t('firstPage')}
      className="h-112 overflow-hidden p-px mask-b-from-85% landscape-phone:h-72"
    >
      <div aria-hidden inert>
        <WrittenMusic
          title={entryTitles(piece, locale).primary}
          piece={written}
          bars={OPENING_BARS}
        />
      </div>
    </figure>
  )
}
