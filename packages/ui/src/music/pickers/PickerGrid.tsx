import { use, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { ToolsPaused } from '../../tools-paused'
import { PickerFree } from './picker-free'

export function TileGrid({
  label,
  className,
  children,
}: {
  label?: string
  className: string
  children: ReactNode
}) {
  return (
    <div className="overflow-hidden rounded-control border border-border bg-card has-focus-visible:overflow-visible">
      <div
        role={label === undefined ? undefined : 'group'}
        aria-label={label}
        className={cn(
          '-me-px -mb-px grid [&>button]:shadow-[inset_-1px_-1px_0_var(--color-border)]',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

export function PickerGrid({
  label,
  rows,
}: {
  label: string
  rows: readonly { readonly label: string; readonly cells: readonly ReactNode[] }[]
}) {
  const headed = use(PickerFree)
  if (headed)
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-4">
        {rows.map((row) => (
          <div key={row.label} role="group" aria-label={row.label}>
            <h4 aria-hidden className="pb-2 section-label">
              {row.label}
            </h4>
            <TileGrid className="grid-cols-4 landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]">
              {row.cells}
            </TileGrid>
          </div>
        ))}
      </div>
    )
  return (
    <div
      role="group"
      aria-label={label}
      className="overflow-hidden rounded-control border border-border bg-border has-focus-visible:overflow-visible"
    >
      {rows.map((row) => (
        <div
          key={row.label}
          role="group"
          aria-label={row.label}
          className="grid grid-cols-4 gap-px border-border not-first:border-t min-[23.75rem]:grid-cols-7"
        >
          {row.cells}
          {Array.from({ length: (7 - (row.cells.length % 7)) % 7 }, (_, at) => (
            <span key={`wide-${at}`} aria-hidden className="hidden bg-card min-[23.75rem]:block" />
          ))}
          {Array.from({ length: (4 - (row.cells.length % 4)) % 4 }, (_, at) => (
            <span key={`narrow-${at}`} aria-hidden className="bg-card min-[23.75rem]:hidden" />
          ))}
        </div>
      ))}
    </div>
  )
}

export function PickerCell({
  label,
  pressed,
  onClick,
  children,
}: {
  label: string
  pressed: boolean
  onClick: () => void
  children: ReactNode
}) {
  const wait = use(ToolsPaused)
  return (
    <button
      type="button"
      aria-label={label}
      title={wait === null ? label : `${label}: ${wait}`}
      aria-pressed={pressed}
      aria-disabled={wait !== null || undefined}
      onClick={wait === null ? onClick : undefined}
      className="grid min-h-13 min-w-11 place-items-center bg-card px-1 text-foreground/75 choice aria-pressed:shadow-[inset_0_0_0_2px_var(--chosen-edge)]! focus-visible:z-10 focus-visible:-outline-offset-3 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-card motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}
