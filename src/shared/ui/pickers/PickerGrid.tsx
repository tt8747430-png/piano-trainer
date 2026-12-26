import { use, type ReactNode } from 'react'
import { cn } from '@/shared/lib'
import { KeysWait } from '../keys-wait'
import { PickerFree } from './picker-free'

const COLUMNS = 'grid-cols-4 min-[23.75rem]:grid-cols-7'
const FREE_COLUMNS = 'grid-cols-4 landscape-phone:grid-cols-[repeat(auto-fill,minmax(3.5rem,1fr))]'

export function PickerGrid({
  label,
  rows,
  columns = 7,
}: {
  label: string
  columns?: 4 | 7
  rows: readonly { readonly label: string; readonly cells: readonly ReactNode[] }[]
}) {
  const free = use(PickerFree)
  return (
    <div
      role="group"
      aria-label={label}
      className={
        free
          ? 'flex flex-col gap-1'
          : 'overflow-hidden rounded-control border border-hairline bg-hairline has-focus-visible:overflow-visible'
      }
    >
      {rows.map((row) => (
        <div
          key={row.label}
          role="group"
          aria-label={row.label}
          className={cn(
            free ? 'grid gap-1' : 'grid gap-px border-hairline not-first:border-t',
            free ? FREE_COLUMNS : columns === 4 ? 'grid-cols-4' : COLUMNS,
          )}
        >
          {row.cells}
          {Array.from({ length: (columns - (row.cells.length % columns)) % columns }, (_, at) => (
            <span
              key={`wide-${at}`}
              aria-hidden
              className={cn(!free && 'bg-card', columns === 7 && 'hidden min-[23.75rem]:block')}
            />
          ))}
          {columns === 7
            ? Array.from({ length: (4 - (row.cells.length % 4)) % 4 }, (_, at) => (
                <span
                  key={`narrow-${at}`}
                  aria-hidden
                  className={cn(!free && 'bg-card', 'min-[23.75rem]:hidden')}
                />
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
  const free = use(PickerFree)
  return (
    <button
      type="button"
      aria-label={label}
      title={wait === null ? label : `${label}: ${wait}`}
      aria-pressed={pressed}
      aria-disabled={wait !== null || undefined}
      disabled={disabled}
      onClick={wait === null ? onClick : undefined}
      className={cn(
        'grid min-h-13 min-w-11 place-items-center bg-card px-0.5 text-foreground/75 choice focus-visible:z-10 focus-visible:-outline-offset-3 disabled:opacity-50 aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground/40 aria-disabled:hover:bg-card motion-reduce:transition-none',
        free && 'min-h-11 rounded-thumb',
      )}
    >
      {children}
    </button>
  )
}
