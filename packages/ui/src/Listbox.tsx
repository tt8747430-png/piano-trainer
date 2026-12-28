import { Check } from 'lucide-react'
import { useId, useRef, type ReactNode } from 'react'
import { cn } from './lib/cn'
import { MENU_LABEL, MENU_ROW, MENU_ROW_FACE, MENU_TICK } from './lib/menu-look'
import { useListboxKeys } from './lib/use-listbox-keys'

interface ListboxOption {
  readonly key: string
  readonly selected: boolean
  readonly disabled?: boolean
  readonly name?: string | undefined
  readonly content: ReactNode
  onChoose(): void
}

interface ListboxGroup {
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
          className="flex flex-col"
        >
          {group.label ? (
            <p id={`${id}-${g}`} className={MENU_LABEL}>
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
                MENU_ROW,
                'aria-selected:bg-chosen aria-selected:text-chosen-foreground',
              )}
            >
              <span className={MENU_ROW_FACE}>{option.content}</span>
              <Check aria-hidden className={cn(MENU_TICK, !option.selected && 'invisible')} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
