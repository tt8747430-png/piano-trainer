import { use, type ReactNode } from 'react'
import { TileGrid } from '../../TileGrid'
import { cn } from '../../lib/cn'
import { ToolsPaused } from '../../tools-paused'
import { GroupsHeaded } from './groups-headed'
import { TileDrop, useTileDrag } from './use-tile-drag'

export function PickerGrid({
  label,
  rows,
}: {
  label: string
  rows: readonly {
    readonly id: string
    readonly label: string
    readonly cells: readonly ReactNode[]
  }[]
}) {
  const Headed = use(GroupsHeaded)
  if (Headed)
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-2">
        {rows.map((row) => (
          <Headed key={row.id} id={row.id} title={row.label}>
            <TileGrid
              label={row.label}
              className="grid-cols-4 landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]"
            >
              {row.cells}
            </TileGrid>
          </Headed>
        ))}
      </div>
    )
  return (
    <div role="group" aria-label={label} className="flex flex-col gap-1">
      {rows.map((row) => (
        <TileGrid
          key={row.label}
          label={row.label}
          className="grid-cols-4 min-[23.75rem]:grid-cols-7"
        >
          {row.cells}
        </TileGrid>
      ))}
    </div>
  )
}

export function PickerCell({
  label,
  pressed,
  wide = false,
  onClick,
  children,
}: {
  label: string
  pressed: boolean
  wide?: boolean
  onClick: () => void
  children: ReactNode
}) {
  const wait = use(ToolsPaused)
  const drag = useTileDrag(children, use(TileDrop))
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={wait === null ? label : `${label}: ${wait}`}
        aria-pressed={pressed}
        aria-disabled={wait !== null || undefined}
        onClick={wait === null ? onClick : undefined}
        onPointerDown={wait === null ? drag.onPointerDown : undefined}
        className={cn(
          wide && 'col-span-2',
          'grid min-h-13 place-items-center rounded-inner bg-card px-1 text-foreground/75 reacts focus-visible:-outline-offset-3 aria-pressed:chosen-look aria-disabled:not-aria-pressed:bg-transparent aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 motion-reduce:transition-none',
        )}
      >
        {children}
      </button>
      {drag.ghost}
    </>
  )
}
