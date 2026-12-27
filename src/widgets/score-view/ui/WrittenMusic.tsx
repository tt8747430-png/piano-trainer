import type { SheetLayout } from '@piano/ui/lib'
import { useMemo } from 'react'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  useSaidHeader,
  useSheetHeadings,
  useStaffNames,
  type ChartPiece,
} from '@/entities/piece'
import { opening } from '../model/opening'
import { SheetMusic, type SheetViewChoice } from './SheetMusic'
import { useLaidOut } from './use-laid-out'

const STILL = () => undefined

const viewIn = (layout: SheetLayout): SheetViewChoice => ({
  layout,
  chordSymbols: true,
  lyrics: true,
  hidden: [],
})

const VIEWS = { lines: viewIn('lines'), page: viewIn('page') } as const

export function WrittenMusic({
  title,
  piece,
  layout = 'lines',
  bars,
  washed,
  playing = null,
}: {
  title: string
  piece: ChartPiece
  layout?: keyof typeof VIEWS
  bars?: number
  washed?: readonly number[]
  playing?: number | null
}) {
  const staffNames = useStaffNames(piece.staves ?? [])
  const performance = useMemo(() => {
    const whole = arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns)
    return bars === undefined ? whole : opening(whole, bars)
  }, [piece, bars])
  const { format, laidOut } = useLaidOut(piece, 'score')
  const headings = useSheetHeadings(piece)
  const credits = useSaidHeader(piece.header)
  const sheet = (
    <SheetMusic
      view={VIEWS[layout]}
      title={title}
      credits={credits}
      layout={format}
      laidOut={laidOut}
      piano={!piece.leadSheet}
      staffNames={staffNames}
      performance={performance}
      headings={headings}
      current={playing ?? 0}
      cursor={playing !== null}
      playing={playing !== null}
      fingers={false}
      names={false}
      positions={false}
      muted={undefined}
      loop={null}
      washed={washed}
      onJump={STILL}
      onLoopChange={STILL}
    />
  )
  if (layout === 'page') return <div className="h-full w-full">{sheet}</div>
  return (
    <div className="overflow-hidden rounded-card bg-card px-4 pt-6 pb-8 text-card-foreground shadow-(--elevation-page) print:shadow-none">
      {sheet}
    </div>
  )
}
