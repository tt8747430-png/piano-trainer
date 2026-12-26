import { use, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { KeysWait } from '../keys-wait'
import { PickerFree } from './picker-free'

const COLUMNS = 'grid-cols-4 min-[23.75rem]:grid-cols-7'

export function PickerGrid({
  label,
  rows,
  columns = 7,
}: {
  label: string
  columns?: 4 | 7
  rows: readonly { readonly label: string; readonly cells: readonly ReactNode[] }[]
}) {
  const headed = use(PickerFree)
  if (headed)
    return (
      <div role="group" aria-label={label} className="flex flex-col gap-4">
        {rows.map((row) => (
          <div key={row.label} role="group" aria-label={row.label}>
            <h4 aria-hidden className="pb-1.5 caps">
              {row.label}
            </h4>
            <div className="grid grid-cols-4 overflow-hidden rounded-control border border-hairline bg-card has-focus-visible:overflow-visible *:shadow-[1px_0_0_var(--color-hairline),0_1px_0_var(--color-hairline)] landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]">
              {row.cells}
            </div>
          </div>
        ))}
      </div>
    )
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
              className={cn('bg-card', columns === 7 && 'hidden min-[23.75rem]:block')}
            />
          ))}
          {columns === 7
            ? Array.from({ length: (4 - (row.cells.length % 4)) % 4 }, (_, at) => (
                <span key={`narrow-${at}`} aria-hidden className="bg-card min-[23.75rem]:hidden" />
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
  const wait = use(KeysWait)
  return (
    <button
      type="button"
      aria-label={label}
      title={wait === null ? label : `${label}: ${wait}`}
      aria-pressed={pressed}
      aria-disabled={wait !== null || undefined}
      disabled={disabled}
      onClick={wait === null ? onClick : undefined}
      className="grid min-h-13 min-w-11 place-items-center bg-card px-0.5 text-foreground/75 choice focus-visible:z-10 focus-visible:-outline-offset-3 disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-card motion-reduce:transition-none"
    >
      {children}
    </button>
  )
}
