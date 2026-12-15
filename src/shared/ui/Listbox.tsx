import { Check } from 'lucide-react'
import { useId, useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '@/shared/lib'

interface ListboxOption {
  readonly key: string
  readonly selected: boolean
  readonly disabled?: boolean
  readonly content: ReactNode
  onChoose(): void
}

export interface ListboxGroup {
  readonly label?: string
  readonly options: readonly ListboxOption[]
}

const MOVES: Readonly<Partial<Record<string, (index: number, count: number) => number>>> = {
  ArrowDown: (index, count) => Math.min(count - 1, index + 1),
  ArrowUp: (index) => Math.max(0, index - 1),
  Home: () => 0,
  End: (_, count) => count - 1,
}

export function Listbox({
  label,
  groups,
  className,
  optionClassName,
}: {
  label: string
  groups: readonly ListboxGroup[]
  className?: string
  optionClassName?: string
}) {
  const id = useId()
  const options = groups.flatMap((group) => group.options)
  const [active, setActive] = useState<string | null>(null)
  const tabStop =
    options.find((option) => option.key === active)?.key ??
    options.find((option) => option.selected)?.key ??
    options[0]?.key

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const move = MOVES[event.key]
    if (!move) return
    event.preventDefault()
    const elements = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')]
    const from = elements.findIndex((element) => element === document.activeElement)
    elements[move(Math.max(from, 0), elements.length)]?.focus()
  }

  const choose = (option: ListboxOption) => {
    if (!option.disabled) option.onChoose()
  }

  return (
    <div
      role="listbox"
      aria-label={label}
      onKeyDown={onKeyDown}
      className={cn('flex flex-col', className)}
    >
      {groups.map((group, g) => (
        <div
          key={group.label ?? g}
          role="group"
          aria-labelledby={group.label ? `${id}-${g}` : undefined}
          className="flex flex-col"
        >
          {group.label ? (
            <p id={`${id}-${g}`} className="text-sm font-semibold text-muted-foreground">
              {group.label}
            </p>
          ) : null}
          {group.options.map((option) => (
            <div
              key={option.key}
              role="option"
              aria-selected={option.selected}
              aria-disabled={option.disabled ? true : undefined}
              tabIndex={option.key === tabStop ? 0 : -1}
              onFocus={() => setActive(option.key)}
              onClick={() => choose(option)}
              onKeyDown={(event) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                choose(option)
              }}
              className={cn(
                'flex w-full cursor-default items-center gap-3 text-left transition-colors duration-quick hover:duration-0 ease-out select-none hover:bg-muted aria-disabled:opacity-50 aria-disabled:hover:bg-transparent focus-visible:-outline-offset-3',
                optionClassName,
              )}
            >
              <span className="flex min-w-0 flex-1 items-center gap-3">{option.content}</span>
              {option.selected ? <Check aria-hidden className="size-5 text-selected" /> : null}
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}
