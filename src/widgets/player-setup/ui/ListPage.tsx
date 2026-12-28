import { useEffect, useRef, type ReactNode } from 'react'
import { Picker } from '@piano/ui'
import { elementIn } from '@piano/ui/lib'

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
  const choices = groups.flatMap((group) => group.choices)
  useEffect(() => {
    const chosen = elementIn(list.current, '[role="option"][tabindex="0"]', HTMLElement)
    chosen?.focus({ preventScroll: true })
    chosen?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <div ref={list} className="flex flex-col gap-4">
      <Picker
        look="open"
        label={label}
        value={choices.find((choice) => choice.selected)?.key ?? null}
        groups={groups.map((group) => ({
          ...(group.label ? { label: group.label } : {}),
          options: group.choices.map((choice) => ({
            value: choice.key,
            label: choice.label,
            ...(choice.note ? { detail: choice.note } : {}),
            icon: choice.picture,
            reason: choice.disabled ? (choice.note ?? choice.label) : undefined,
          })),
        }))}
        onChange={(key) => choices.find((choice) => choice.key === key)?.onChoose()}
      />
      {children}
    </div>
  )
}
