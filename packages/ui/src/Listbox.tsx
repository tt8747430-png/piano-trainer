import { Check } from 'lucide-react'
import { useId, useRef, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { matchesQuery } from './lib/fold-text'
import { MENU_LABEL, MENU_ROW, MENU_ROW_FACE, MENU_TICK } from './lib/menu-look'
import { useListboxKeys } from './lib/use-listbox-keys'
import {
  optionName,
  optionsIn,
  type Option,
  type OptionGroup,
  type OptionSet,
  type OptionValue,
} from './option'
import { SearchBox } from './SearchBox'

const LONG = 24

type ListboxProps<V extends OptionValue> = OptionSet<V> & {
  readonly label: string
  readonly searched?: boolean
} & (
    | {
        readonly multiple?: false
        readonly value: V | null
        readonly onChange: (value: V) => void
      }
    | {
        readonly multiple: true
        readonly value: readonly V[]
        readonly onChange: (value: V[]) => void
      }
  )

const LONGEST_SYMBOL = 10
const SYMBOL_WIDTH = 0.85
const LONGEST_BESIDE = 40

const explains = <V extends OptionValue>(options: readonly Option<V>[]): boolean =>
  options.some(({ detail = '' }) => detail.length > LONGEST_BESIDE)

function symbolColumn<V extends OptionValue>(options: readonly Option<V>[]): number {
  const longest = Math.max(0, ...options.map((o) => (o.detail ? o.label.length : 0)))
  return longest <= LONGEST_SYMBOL ? longest : 0
}

function OptionFace<V extends OptionValue>({
  option,
  column,
  under,
}: {
  option: Option<V>
  column: number
  under: boolean
}): ReactNode {
  if (option.face !== undefined) return option.face
  if (under)
    return (
      <span className="flex min-w-0 items-center gap-2">
        {option.icon}
        <span className="flex min-w-0 flex-col wrap-break-word large-text:hyphens-long-words">
          {option.label}
          {option.detail ? (
            <span className="text-sm text-muted-foreground">{option.detail}</span>
          ) : null}
        </span>
      </span>
    )
  const inColumn = option.detail !== undefined && column > 0
  return (
    <span className="flex min-w-0 items-center gap-2 large-text:flex-wrap large-text:gap-y-0">
      {option.icon}
      <span
        className={cn(
          'min-w-0 wrap-break-word large-text:hyphens-long-words',
          inColumn && 'shrink-0 large-text:shrink',
        )}
        style={inColumn ? { minWidth: `${column * SYMBOL_WIDTH}ch` } : undefined}
      >
        {option.label}
      </span>
      {option.detail ? (
        <span className="min-w-0 leading-tight wrap-break-word text-muted-foreground">
          {option.detail}
        </span>
      ) : null}
    </span>
  )
}

export function Listbox<V extends OptionValue>(props: ListboxProps<V>) {
  const { label, searched = false } = props
  const { t } = useTranslation('common')
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const keys = useListboxKeys(list)
  const [query, setQuery] = useState('')

  const groups: readonly OptionGroup<V>[] = props.groups ?? [{ options: props.options }]
  const all = optionsIn(props)
  const searches = searched && all.length >= LONG
  const shown = groups
    .map((group) => ({
      ...group,
      options: searches
        ? group.options.filter(({ label: name, title = '', detail = '' }) =>
            matchesQuery([name, title, detail], query),
          )
        : group.options,
    }))
    .filter((group) => group.options.length > 0)
  const listed = shown.flatMap((group) => group.options)
  const column = symbolColumn(listed)
  const under = explains(listed)

  const isChosen = (value: V) =>
    props.multiple ? props.value.includes(value) : value === props.value
  const choose = (option: Option<V>) => {
    if (option.reason !== undefined) return
    if (!props.multiple) return props.onChange(option.value)
    props.onChange(
      all.map(({ value }) => value).filter((value) => isChosen(value) !== (value === option.value)),
    )
  }

  const rows = (
    <div
      ref={list}
      role="listbox"
      aria-label={label}
      aria-multiselectable={props.multiple ? true : undefined}
      onKeyDown={keys.onKeyDown}
      onFocus={keys.onFocus}
      className="flex flex-col"
    >
      {shown.map((group, g) => (
        <div
          key={group.label ?? g}
          role="group"
          aria-labelledby={group.label ? `${id}-${g}` : undefined}
          className="flex flex-col"
        >
          {group.label ? (
            <p id={`${id}-${g}`} className={MENU_LABEL}>
              {group.label}
            </p>
          ) : null}
          {group.options.map((option, at) => {
            const { reason } = option
            const why = `${id}-${g}-${at}-why`
            const selected = isChosen(option.value)
            return (
              <div
                key={String(option.value)}
                role="option"
                aria-label={optionName(option) ?? (reason === undefined ? undefined : option.label)}
                aria-describedby={reason === undefined ? undefined : why}
                aria-selected={selected}
                aria-disabled={reason === undefined ? undefined : true}
                onClick={() => choose(option)}
                className={cn(MENU_ROW, 'aria-selected:chosen-row aria-disabled:opacity-100')}
              >
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className={cn(MENU_ROW_FACE, reason !== undefined && 'opacity-50')}>
                    <OptionFace option={option} column={column} under={under} />
                  </span>
                  {reason === undefined ? null : (
                    <span id={why} className="text-sm text-pretty text-muted-foreground">
                      {reason}
                    </span>
                  )}
                </span>
                <Check aria-hidden className={cn(MENU_TICK, !selected && 'invisible')} />
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
  if (!searches) return rows
  return (
    <div className="flex flex-col gap-3">
      <div
        onKeyDown={(event) => {
          if (event.key !== 'ArrowDown' || event.nativeEvent.isComposing) return
          event.preventDefault()
          keys.enter()
        }}
      >
        <SearchBox
          label={t('nav.search')}
          value={query}
          onChange={setQuery}
          onEnter={() => {
            const [first] = listed
            if (query.trim() && first) choose(first)
          }}
        />
      </div>
      {shown.length > 0 ? (
        rows
      ) : (
        <p role="status" className="px-2 py-2 text-sm text-muted-foreground">
          {t('picker.none', { query: query.trim() })}
        </p>
      )}
    </div>
  )
}
