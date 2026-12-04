import { ArrowUpDown, ChevronDown } from 'lucide-react'
import { cn } from '@/shared/lib'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu'

interface SortProps<Sort extends string, Way extends string> {
  readonly label: string
  readonly sort: Sort
  readonly sorts: readonly { readonly value: Sort; readonly label: string }[]
  readonly onSort: (sort: Sort) => void
  readonly ways?: {
    readonly way: Way
    readonly options: readonly { readonly value: Way; readonly label: string }[]
    readonly onWay: (way: Way) => void
  }
}

export function SortMenu<Sort extends string, Way extends string = never>({
  label,
  sort,
  sorts,
  onSort,
  ways,
  head = false,
  field = false,
}: SortProps<Sort, Way> & { readonly head?: boolean; readonly field?: boolean }) {
  const current = sorts.find((each) => each.value === sort)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`${label}: ${current?.label ?? ''}`}
        className={cn(
          'flex min-h-11 items-center font-semibold',
          field
            ? 'h-full gap-1 rounded-pill px-3 text-sm text-foreground hover:bg-(--hairline)'
            : 'rounded-control text-link',
          field ? null : head ? 'gap-1.5 text-footnote' : 'gap-2 text-base',
        )}
      >
        {current?.label}
        {field ? (
          <ChevronDown aria-hidden className="size-4" />
        ) : (
          <ArrowUpDown aria-hidden className={head ? 'size-3.5' : 'size-4.5'} />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-57.5">
        <DropdownMenuRadioGroup value={sort} onValueChange={(next: Sort) => onSort(next)}>
          {sorts.map((each) => (
            <DropdownMenuRadioItem
              key={each.value}
              value={each.value}
              closeOnClick
              className="min-h-11 text-base"
            >
              {each.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {ways ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuRadioGroup
              value={ways.way}
              onValueChange={(next: Way) => ways.onWay(next)}
            >
              {ways.options.map((each) => (
                <DropdownMenuRadioItem
                  key={each.value}
                  value={each.value}
                  closeOnClick
                  className="min-h-11 text-base"
                >
                  {each.label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function CountSort<Sort extends string, Way extends string = never>({
  count,
  ...sort
}: SortProps<Sort, Way> & {
  readonly count: string
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-subhead font-semibold text-muted-foreground tabular-nums">{count}</span>
      <SortMenu {...sort} />
    </div>
  )
}
