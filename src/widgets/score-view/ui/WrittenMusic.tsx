import { useMemo } from 'react'
import { catalogPatterns } from '@/entities/pattern'
import {
  arrangePiece,
  ownChoice,
  useSaidHeader,
  useSheetHeadings,
  useStaffNames,
  type ChartPiece,
  type PieceMusic,
} from '@/entities/piece'
import { SheetMusic, type SheetViewChoice } from './SheetMusic'
import { useLaidOut } from './use-laid-out'

const STILL = () => undefined

export function WrittenMusic({
  title,
  music,
  view,
  washed,
}: {
  title: string
  music: PieceMusic
  view: SheetViewChoice
  washed?: readonly number[]
}) {
  const staffNames = useStaffNames(music.staves ?? [])
  const piece = useMemo<ChartPiece>(
    () => ({ id: 'written', kind: 'song', title, ...music }),
    [music, title],
  )
  const performance = useMemo(
    () => arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns),
    [piece],
  )
  const { format, laidOut } = useLaidOut(music, 'score')
  const headings = useSheetHeadings(piece)
  const credits = useSaidHeader(music.header)
  return (
    <div className="h-full w-full">
      <SheetMusic
        view={view}
        title={title}
        credits={credits}
        layout={format}
        laidOut={laidOut}
        piano={!music.leadSheet}
        staffNames={staffNames}
        performance={performance}
        headings={headings}
        current={0}
        cursor={false}
        fingers={false}
        names={false}
        positions={false}
        muted={undefined}
        loop={null}
        washed={washed}
        onJump={STILL}
        onLoopChange={STILL}
      />
    </div>
  )
}
