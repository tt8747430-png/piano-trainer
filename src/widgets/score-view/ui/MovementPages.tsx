import {
  useSaidHeader,
  useSheetHeadings,
  useStaffNames,
  type LayoutRef,
  type SheetHeader,
} from '@/entities/piece'
import { EngravedPages, type EngravedPagesProps } from './EngravedPages'
import type { PlayedMovement } from './use-played-movements'
import { useLaidOut } from './use-laid-out'

export function MovementPages({
  movement: { piece, performance },
  layout = 'score',
  credits,
  ...pages
}: {
  movement: PlayedMovement
  layout?: LayoutRef
  credits?: SheetHeader | undefined
} & Pick<
  EngravedPagesProps,
  'title' | 'view' | 'heads' | 'firstPage' | 'above' | 'onLaid' | 'onReady'
>) {
  const said = useSaidHeader(piece.header)
  const { format, laidOut } = useLaidOut(piece, layout)
  return (
    <EngravedPages
      heads="movement"
      {...pages}
      performance={performance}
      piano={!piece.leadSheet}
      staffNames={useStaffNames(piece.staves ?? [])}
      headings={useSheetHeadings(piece)}
      layout={format}
      laidOut={laidOut}
      credits={credits ?? said}
    />
  )
}
