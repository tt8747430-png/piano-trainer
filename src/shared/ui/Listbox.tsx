import { Check } from 'lucide-react'
import { useId, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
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

// Letters typed within this time make one search, as in a native list.
const TYPEAHEAD_MS = 500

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

  const typed = useRef({ text: '', at: 0 })

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const elements = [...event.currentTarget.querySelectorAll<HTMLElement>('[role="option"]')]
    const from = Math.max(
      elements.findIndex((element) => element === document.activeElement),
      0,
    )
    const move = MOVES[event.key]
    if (move) {
      event.preventDefault()
      elements[move(from, elements.length)]?.focus()
      return
    }
    const letter = event.key.length === 1 && event.key !== ' '
    if (!letter || event.ctrlKey || event.metaKey || event.altKey) return
    const now = event.timeStamp
    const fresh = now - typed.current.at > TYPEAHEAD_MS
    const text = (fresh ? '' : typed.current.text) + event.key.toLocaleLowerCase()
    typed.current = { text, at: now }
    // A new search starts after the focused option; a longer one may stay on it.
    const order = [
      ...elements.slice(from + (fresh ? 1 : 0)),
      ...elements.slice(0, from + (fresh ? 1 : 0)),
    ]
    const name = (element: HTMLElement) => (element.textContent ?? '').trim().toLocaleLowerCase()
    order.find((element) => name(element).startsWith(text))?.focus()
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
