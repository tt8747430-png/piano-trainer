import { useCallback, useEffect, useState } from 'react'
import {
  movementTitle,
  pageFormat,
  printedHeader,
  sheetHeader,
  useCreditNames,
  type LayoutRef,
} from '@/entities/piece'
import { EngravedPages, type EngravedPagesProps } from './EngravedPages'
import { MovementPages } from './MovementPages'
import type { PageFoot } from '../model/deal-pages'
import type { LaidSheets } from './SheetPages'
import type { PlayedMovement } from './use-played-movements'

export interface PrintedMovements {
  readonly layout: LayoutRef
  readonly list: readonly PlayedMovement[]
}

function PrintedMovement({
  movement,
  at,
  songTitle,
  onLaid,
  onReady,
  ...pages
}: {
  movement: PlayedMovement
  at: number
  songTitle: string
  layout: LayoutRef
  view: EngravedPagesProps['view']
  firstPage: number
  above: PageFoot | undefined
  onLaid: (at: number, laid: LaidSheets) => void
  onReady: (at: number) => void
}) {
  const said = useCreditNames()
  const { piece } = movement
  const opens = at === 0
  return (
    <MovementPages
      {...pages}
      movement={movement}
      heads={opens ? 'song' : 'movement'}
      title={opens ? songTitle : (movementTitle(piece, pages.layout) ?? '')}
      credits={opens ? sheetHeader(piece, printedHeader(piece, said)) : undefined}
      onLaid={useCallback((laid: LaidSheets) => onLaid(at, laid), [at, onLaid])}
      onReady={useCallback(() => onReady(at), [at, onReady])}
    />
  )
}

function MovementsInOrder({
  movements: { layout, list },
  title,
  view,
  running,
  onReady,
}: Pick<EngravedPagesProps, 'title' | 'view'> & {
  movements: PrintedMovements
  running: boolean
  onReady: () => void
}) {
  const [laid, setLaid] = useState<Readonly<Record<number, LaidSheets>>>({})
  const [drawn, setDrawn] = useState<ReadonlySet<number>>(new Set())
  const onLaid = useCallback(
    (at: number, sheets: LaidSheets) => setLaid((was) => ({ ...was, [at]: sheets })),
    [],
  )
  const onDrawn = useCallback((at: number) => setDrawn((was) => new Set(was).add(at)), [])
  const all = drawn.size === list.length
  useEffect(() => {
    if (!all) return
    const settled = requestAnimationFrame(onReady)
    return () => cancelAnimationFrame(settled)
  }, [all, onReady])
  const pagesBefore = (at: number) =>
    list.slice(0, at).reduce((sum, _, before) => sum + (laid[before]?.count ?? 0), 0)
  const begun = running ? list.slice(0, drawn.size + 1) : list
  return begun.map((movement, at) => (
    <PrintedMovement
      key={at}
      movement={movement}
      at={at}
      songTitle={title}
      layout={layout}
      view={view}
      firstPage={pagesBefore(at) + 1}
      above={running ? laid[at - 1]?.foot : undefined}
      onLaid={onLaid}
      onReady={onDrawn}
    />
  ))
}

export function PrintedScore({
  movements,
  onReady,
  ...open
}: Omit<EngravedPagesProps, 'heads' | 'firstPage' | 'above' | 'onLaid' | 'onReady'> & {
  movements?: PrintedMovements | undefined
  onReady: () => void
}) {
  const { width, height, margins } = pageFormat(open.layout)
  const size = `size: ${width}px ${height}px`
  const margin = `margin: ${margins.top}px ${margins.right}px ${margins.bottom}px ${margins.left}px`
  return (
    <div data-slot="printed-score" className="flex flex-col">
      <style>{`@page score { ${size} } @page score-chords { ${size}; ${margin} }`}</style>
      {movements && movements.list.length > 1 ? (
        <MovementsInOrder
          movements={movements}
          title={open.title}
          view={open.view}
          running={open.layout?.flowBreak === 'none'}
          onReady={onReady}
        />
      ) : (
        <EngravedPages {...open} onReady={onReady} />
      )}
    </div>
  )
}
