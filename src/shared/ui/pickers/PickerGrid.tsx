import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

const COLUMNS = 'grid-cols-4 min-[380px]:grid-cols-7'

export function PickerGrid({
  label,
  rows,
  columns = 7,
}: {
  label: string
  columns?: 4 | 7
  rows: readonly { readonly label: string; readonly cells: readonly ReactNode[] }[]
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="overflow-hidden rounded-control border border-hairline bg-hairline has-focus-visible:overflow-visible"
    >
      {rows.map((row) => (
        <div
          key={row.label}
          role="group"
          aria-label={row.label}
          className={cn(
            'grid gap-px border-hairline not-first:border-t',
            columns === 4 ? 'grid-cols-4' : COLUMNS,
          )}
        >
          {row.cells}
          {Array.from({ length: (columns - (row.cells.length % columns)) % columns }, (_, at) => (
            <span
              key={`wide-${at}`}
              aria-hidden
              className={cn('bg-card', columns === 7 && 'hidden min-[380px]:block')}
            />
          ))}
          {columns === 7
            ? Array.from({ length: (4 - (row.cells.length % 4)) % 4 }, (_, at) => (
                <span key={`narrow-${at}`} aria-hidden className="bg-card min-[380px]:hidden" />
              ))
            : null}
        </div>
      ))}
    </div>
  )
}

export function PickerCell({
  label,
  pressed,
  disabled = false,
  onClick,
  children,
}: {
  label: string
  pressed: boolean
  disabled?: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className="grid min-h-13 min-w-11 place-items-center bg-card px-0.5 text-foreground/75 choice focus-visible:z-10 focus-visible:-outline-offset-3 disabled:opacity-50 motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}
