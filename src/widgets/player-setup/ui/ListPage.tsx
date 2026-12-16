import { useEffect, useRef, type ReactNode } from 'react'
import { Listbox } from '@/shared/ui'
import { elementIn } from '@/shared/lib'

interface SheetChoice {
  readonly key: string
  readonly label: string
  readonly note?: string | undefined
  readonly picture?: ReactNode
  readonly selected: boolean
  readonly disabled?: boolean
  onChoose(): void
}

interface SheetChoiceGroup {
  readonly label?: string
  readonly choices: readonly SheetChoice[]
}

export function ListPage({
  label,
  groups,
  children,
}: {
  label: string
  groups: readonly SheetChoiceGroup[]
  children?: ReactNode
}) {
  const list = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const chosen = elementIn(list.current, '[role="option"][tabindex="0"]', HTMLElement)
    chosen?.focus({ preventScroll: true })
    chosen?.scrollIntoView?.({ block: 'center' })
  }, [])
  return (
    <div ref={list} className="flex flex-col gap-4">
      <Listbox
        label={label}
        className="gap-4"
        optionClassName="min-h-14 border-b border-border py-2"
        groups={groups.map((group) => ({
          ...(group.label ? { label: group.label } : {}),
          options: group.choices.map((choice) => ({
            key: choice.key,
            selected: choice.selected,
            ...(choice.disabled ? { disabled: true } : {}),
            onChoose: choice.onChoose,
            content: (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{choice.label}</span>
                  {choice.note ? (
                    <>
                      {' '}
                      <span className="block text-sm text-muted-foreground">{choice.note}</span>
                    </>
                  ) : null}
                </span>
                {choice.picture}
              </>
            ),
          })),
        }))}
      />
      {children}
    </div>
  )
}
