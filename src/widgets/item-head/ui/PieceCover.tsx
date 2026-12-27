import { useMemo, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { COVER_PICTURE_ICONS, useLibrary } from '@/entities/library'
import { isPiece, pieceKey, type Entry, type Piece, incipitScore } from '@/entities/piece'
import { cn } from '@piano/ui/lib'
import { useElementSize } from '@/shared/lib'
import { keyShown } from '@/shared/lib/music'
import { LazyScoreView } from '@/shared/ui'
import { PAINT } from '@piano/ui'

const SCALE_PER_PX = 1 / 200

export function PieceCover({
  entry,
  className,
  decorative = false,
}: {
  entry: Entry
  className?: string
  decorative?: boolean
}) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const look = useLibrary((state) => state.songLooks[entry.id])
  const Icon = look ? COVER_PICTURE_ICONS[look.picture] : null
  const paint = PAINT[look?.paint ?? 'yellow']
  return (
    <div
      {...(decorative ? { 'aria-hidden': true } : { role: 'img', 'aria-label': t('cover') })}
      className={cn(
        'grid aspect-square place-items-center overflow-hidden rounded-card font-display font-semibold',
        paint.fill,
        paint.ink,
        className,
      )}
    >
      {Icon ? (
        <Icon aria-hidden className="size-1/3" />
      ) : isPiece(entry) ? (
        <Incipit piece={entry} />
      ) : (
        <span aria-hidden className="text-[length:inherit]">
          {keyShown(pieceKey(entry), locale)}
        </span>
      )}
    </div>
  )
}

function Incipit({ piece }: { piece: Piece }) {
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const score = useMemo(() => incipitScore(piece), [piece])
  const inner = Math.round(width * 0.84)
  return (
    <div ref={box} aria-hidden className="grid w-full place-items-center">
      {inner > 0 ? <LazyScoreView score={score} scale={inner * SCALE_PER_PX} fill={inner} /> : null}
    </div>
  )
}
