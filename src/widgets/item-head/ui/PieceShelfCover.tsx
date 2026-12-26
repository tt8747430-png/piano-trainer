import { useMemo } from 'react'
import { useLibrary } from '@/entities/library'
import {
  entryAuthor,
  entryTitles,
  isPiece,
  shownCredits,
  useCreditNames,
  type Entry,
  incipitSteps,
} from '@/entities/piece'
import { useLocale } from '@/shared/i18n'
import { sentenceStart } from '@/shared/lib'
import { PieceCover } from './PieceCover'

const WIDTH = 150
const HEIGHT = 96
const LINES = [46, 51, 56, 61, 66]
const MIDDLE = 56
const STEP = 2.5
const TITLE_ROOM = 250

export function PieceShelfCover({ entry }: { entry: Entry }) {
  const locale = useLocale()
  const look = useLibrary((state) => state.songLooks[entry.id])
  const said = useCreditNames()
  const steps = useMemo(() => (isPiece(entry) ? incipitSteps(entry, 7) : []), [entry])
  if (look) return <PieceCover entry={entry} decorative className="aspect-150/96 w-full" />
  const author = isPiece(entry) ? entryAuthor({ credits: shownCredits(entry) }) : undefined
  const title = entryTitles(entry, locale).primary
  const gap = steps.length > 0 ? (WIDTH - 44) / steps.length : 0
  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      className="block w-full rounded-thumb bg-(--print-paper) text-(--print-ink) shadow-[0_0_0_1px_var(--color-border),0_6px_14px_-8px_color-mix(in_oklab,var(--shade)_25%,transparent)]"
    >
      <text
        x={WIDTH / 2}
        y={20}
        textAnchor="middle"
        fontSize={Math.min(12, TITLE_ROOM / title.length)}
        fill="currentColor"
        className="font-display"
      >
        {title}
      </text>
      {author ? (
        <text x={WIDTH / 2} y={32} textAnchor="middle" fontSize={7} className="fill-(--print-soft)">
          {sentenceStart(said(author), locale)}
        </text>
      ) : null}
      {LINES.map((y) => (
        <path key={y} d={`M8 ${y}H${WIDTH - 8}`} stroke="currentColor" strokeWidth={0.6} />
      ))}
      <text x={9} y={70} fontSize={24} fill="currentColor" className="font-music">
        𝄞
      </text>
      {steps.map((step, i) => (
        <ellipse
          key={i}
          cx={30 + i * gap}
          cy={MIDDLE - step * STEP}
          rx={3}
          ry={2.3}
          fill="currentColor"
        />
      ))}
    </svg>
  )
}
