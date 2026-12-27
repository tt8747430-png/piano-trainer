import { ArrowUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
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

function SortChoices<Value extends string>({
  value,
  options,
  onChoose,
}: {
  readonly value: Value
  readonly options: readonly { readonly value: Value; readonly label: string }[]
  readonly onChoose: (value: Value) => void
}) {
  return (
    <DropdownMenuRadioGroup value={value} onValueChange={(next: Value) => onChoose(next)}>
      {options.map((each) => (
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
  )
}

export function SortMenu<Sort extends string, Way extends string = never>({
  label,
  sort,
  sorts,
  onSort,
  ways,
  look = 'text',
}: SortProps<Sort, Way> & { readonly look?: 'text' | 'icon' }) {
  const { t } = useTranslation('common')
  const current = sorts.find((each) => each.value === sort)
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={current ? t('labelled', { label, value: current.label }) : label}
        className={cn(
          'flex min-h-11 items-center font-semibold whitespace-nowrap large-text:text-start large-text:whitespace-normal',
          look === 'text' && 'gap-2 rounded-control text-base text-link',
          look === 'icon' &&
            'size-10 min-h-0 justify-center rounded-pill text-muted-foreground hover:bg-muted hover:text-foreground pointer-coarse:size-11',
        )}
      >
        {look === 'icon' ? null : current?.label}
        <ArrowUpDown aria-hidden className={look === 'icon' ? 'size-4' : 'size-4.5'} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-57.5 max-w-[calc(100vw-2rem)]">
        <SortChoices value={sort} options={sorts} onChoose={onSort} />
        {ways ? (
          <>
            <DropdownMenuSeparator />
            <SortChoices value={ways.way} options={ways.options} onChoose={ways.onWay} />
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
  readonly count: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-3">
      <span className="text-subhead font-semibold text-muted-foreground tabular-nums">{count}</span>
      <SortMenu {...sort} />
    </div>
  )
}
