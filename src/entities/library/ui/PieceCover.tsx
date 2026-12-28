import {
  COVER_PICTURE_ICONS,
  ItemPicture,
  LazyScoreView,
  type ItemPictureOf,
} from '@piano/ui/music'
import { useMemo, useRef } from 'react'
import { keyShown } from '@piano/music'
import { PAINT } from '@piano/ui'
import { cn, useElementSize, useLocale } from '@piano/ui/lib'
import {
  entryAuthor,
  entryTitles,
  incipitOf,
  incipitScore,
  incipitSteps,
  isPiece,
  pieceKey,
  shownCredits,
  useCreditNames,
  type Entry,
  type Piece,
} from '@/entities/piece/@x/library'
import { sentenceStart } from '@/shared/lib'
import { useLibrary } from '../model/context'

const SCALE_PER_PX = 1 / 200
const PAGE = 'rounded-card'

function EngravedOpening({ piece }: { piece: Piece }) {
  const box = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(box)
  const score = useMemo(() => incipitScore(piece), [piece])
  const inner = Math.round(width * 0.84)
  return (
    <div ref={box} className="grid w-full place-items-center">
      {inner > 0 ? <LazyScoreView score={score} scale={inner * SCALE_PER_PX} fill={inner} /> : null}
    </div>
  )
}

const SHELF = {
  width: 150,
  height: 96,
  lines: [46, 51, 56, 61, 66],
  middle: 56,
  step: 2.5,
} as const
const TITLE_ROOM = 250

function PrintedPage({ entry, className }: { entry: Entry; className?: string | undefined }) {
  const locale = useLocale()
  const said = useCreditNames()
  const steps = useMemo(() => (isPiece(entry) ? incipitSteps(entry, 7) : []), [entry])
  const author = isPiece(entry) ? entryAuthor({ credits: shownCredits(entry) }) : undefined
  const title = entryTitles(entry, locale).primary
  const gap = steps.length > 0 ? (SHELF.width - 44) / steps.length : 0
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${SHELF.width} ${SHELF.height}`}
      className={cn(
        'block w-full rounded-control bg-(--print-paper) text-(--print-ink) ring-1 ring-border',
        className,
      )}
    >
      <text
        x={SHELF.width / 2}
        y={20}
        textAnchor="middle"
        fontSize={Math.min(12, TITLE_ROOM / title.length)}
        fill="currentColor"
      >
        {title}
      </text>
      {author ? (
        <text
          x={SHELF.width / 2}
          y={32}
          textAnchor="middle"
          fontSize={7}
          className="fill-(--print-soft)"
        >
          {sentenceStart(said(author), locale)}
        </text>
      ) : null}
      {SHELF.lines.map((y) => (
        <path key={y} d={`M8 ${y}H${SHELF.width - 8}`} stroke="currentColor" strokeWidth={0.6} />
      ))}
      <text x={9} y={70} fontSize={24} fill="currentColor" className="font-music">
        𝄞
      </text>
      {steps.map((step, i) => (
        <ellipse
          key={i}
          cx={30 + i * gap}
          cy={SHELF.middle - step * SHELF.step}
          rx={3}
          ry={2.3}
          fill="currentColor"
        />
      ))}
    </svg>
  )
}

function PageCover({ entry, className }: { entry: Entry; className?: string | undefined }) {
  const locale = useLocale()
  return isPiece(entry) ? (
    <ItemPicture
      picture={{ kind: 'drawn', node: <EngravedOpening piece={entry} /> }}
      size="fill"
      className={cn(PAGE, PAINT.yellow.fill, PAINT.yellow.ink, className)}
    />
  ) : (
    <ItemPicture
      picture={{ kind: 'word', text: keyShown(pieceKey(entry), locale), paint: 'yellow' }}
      size="fill"
      className={cn(PAGE, className)}
    />
  )
}

type PieceCoverSize = 'table' | 'row' | 'card' | 'head' | 'page' | 'shelf'

function Cover({
  entry,
  size,
  className,
}: {
  entry: Entry
  size: PieceCoverSize
  className?: string | undefined
}) {
  const look = useLibrary((state) => state.songLooks[entry.id])
  const chosen: ItemPictureOf | null = look
    ? { kind: 'icon', icon: COVER_PICTURE_ICONS[look.picture], paint: look.paint }
    : null
  if (size === 'page')
    return chosen ? (
      <ItemPicture picture={chosen} size="fill" className={cn(PAGE, className)} />
    ) : (
      <PageCover entry={entry} className={className} />
    )
  if (size === 'shelf')
    return chosen ? (
      <ItemPicture picture={chosen} size="fill" className={cn('aspect-150/96', className)} />
    ) : (
      <PrintedPage entry={entry} className={className} />
    )
  return (
    <ItemPicture
      picture={chosen ?? { kind: 'notes', steps: incipitOf(entry) }}
      size={size}
      className={className}
    />
  )
}

export function PieceCover({
  entry,
  size,
  label,
  className,
}: {
  entry: Entry
  size: PieceCoverSize
  label?: string
  className?: string
}) {
  const cover = <Cover entry={entry} size={size} className={className} />
  return label ? (
    <span role="img" aria-label={label} className="contents">
      {cover}
    </span>
  ) : (
    cover
  )
}
