import { useCallback, useRef, useState } from 'react'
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
import type { PlayedMovement } from './use-played-movements'

export interface PrintedMovements {
  readonly layout: LayoutRef
  readonly list: readonly PlayedMovement[]
}

function PrintedMovement({
  movement,
  at,
  songTitle,
  onPages,
  onReady,
  ...pages
}: {
  movement: PlayedMovement
  at: number
  songTitle: string
  layout: LayoutRef
  view: EngravedPagesProps['view']
  firstPage: number
  onPages: (at: number, count: number) => void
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
      onPages={useCallback((count: number) => onPages(at, count), [at, onPages])}
      onReady={useCallback(() => onReady(at), [at, onReady])}
    />
  )
}

function MovementsInOrder({
  movements: { layout, list },
  title,
  view,
  onReady,
}: Pick<EngravedPagesProps, 'title' | 'view'> & {
  movements: PrintedMovements
  onReady: () => void
}) {
  const [counts, setCounts] = useState<Readonly<Record<number, number>>>({})
  const drawn = useRef(new Set<number>())
  const onPages = useCallback(
    (at: number, count: number) =>
      setCounts((was) => (was[at] === count ? was : { ...was, [at]: count })),
    [],
  )
  const onDrawn = useCallback(
    (at: number) => {
      drawn.current.add(at)
      if (drawn.current.size === list.length) requestAnimationFrame(onReady)
    },
    [list, onReady],
  )
  const pagesBefore = (at: number) =>
    list.slice(0, at).reduce((sum, _, before) => sum + (counts[before] ?? 0), 0)
  return list.map((movement, at) => (
    <PrintedMovement
      key={at}
      movement={movement}
      at={at}
      songTitle={title}
      layout={layout}
      view={view}
      firstPage={pagesBefore(at) + 1}
      onPages={onPages}
      onReady={onDrawn}
    />
  ))
}

export function PrintedScore({
  movements,
  onReady,
  ...open
}: Omit<EngravedPagesProps, 'heads' | 'firstPage' | 'onPages' | 'onReady'> & {
  movements?: PrintedMovements | undefined
  onReady: () => void
}) {
  const page = pageFormat(open.layout)
  return (
    <div data-slot="printed-score" className="flex flex-col">
      <style>{`@page score { size: ${page.width}px ${page.height}px }`}</style>
      {movements && movements.list.length > 1 ? (
        <MovementsInOrder
          movements={movements}
          title={open.title}
          view={open.view}
          onReady={onReady}
        />
      ) : (
        <EngravedPages {...open} onReady={onReady} />
      )}
    </div>
  )
}
