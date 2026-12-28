import { Check } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { useListboxKeys } from './lib/use-listbox-keys'

interface ListboxOption {
  readonly key: string
  readonly selected: boolean
  readonly disabled?: boolean
  readonly name?: string | undefined
  readonly content: ReactNode
  onChoose(): void
}

export interface ListboxGroup {
  readonly label?: string
  readonly options: readonly ListboxOption[]
}

export function Listbox({
  label,
  groups,
  multiple = false,
}: {
  label: string
  groups: readonly ListboxGroup[]
  multiple?: boolean
}) {
  const id = useId()
  const list = useRef<HTMLDivElement>(null)
  const keys = useListboxKeys(list)

  const choose = (option: ListboxOption) => {
    if (!option.disabled) option.onChoose()
  }

  return (
    <div
      ref={list}
      role="listbox"
      aria-label={label}
      aria-multiselectable={multiple ? true : undefined}
      onKeyDown={keys.onKeyDown}
      onFocus={keys.onFocus}
      className="flex flex-col"
    >
      {groups.map((group, g) => (
        <div
          key={group.label ?? g}
          role="group"
          aria-labelledby={group.label ? `${id}-${g}` : undefined}
          className="flex flex-col gap-0.5"
        >
          {group.label ? (
            <p
              id={`${id}-${g}`}
              className="px-3 pt-3 pb-1 text-sm font-semibold text-muted-foreground"
            >
              {group.label}
            </p>
          ) : null}
          {group.options.map((option) => (
            <div
              key={option.key}
              role="option"
              aria-label={option.name}
              aria-selected={option.selected}
              aria-disabled={option.disabled ? true : undefined}
              onClick={() => choose(option)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                choose(option)
              }}
              className={cn(
                'flex min-h-10 pointer-coarse:min-h-11 w-full cursor-default items-center gap-3 rounded-control px-3 text-left text-base py-1.5 transition-colors duration-quick hover:duration-0 ease-out select-none hover:bg-muted aria-selected:bg-chosen aria-selected:text-chosen-foreground aria-disabled:opacity-50 aria-disabled:hover:bg-transparent focus-visible:-outline-offset-3',
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-3">{option.content}</span>
              {option.selected ? (
                <Check aria-hidden className="size-5 shrink-0 text-chosen-edge" />
              ) : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
