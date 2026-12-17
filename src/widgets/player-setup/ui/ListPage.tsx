import { useEffect, useRef, type ReactNode } from 'react'
import { PickerList } from '@/shared/ui'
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
  const choiceOf = (key: string) =>
    groups.flatMap((group) => group.choices).find((choice) => choice.key === key)
  useEffect(() => {
    const chosen = elementIn(list.current, '[role="option"][tabindex="0"]', HTMLElement)
    chosen?.focus({ preventScroll: true })
    chosen?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <div ref={list} className="flex flex-col gap-4">
      <PickerList
        label={label}
        groups={groups.map((group) => ({
          ...(group.label ? { label: group.label } : {}),
          options: group.choices.map((choice) => ({
            value: choice.key,
            label: choice.label,
            detail: choice.note,
            icon: choice.picture,
            reason: choice.disabled ? choice.label : undefined,
          })),
        }))}
        chosen={(key) => choiceOf(key)?.selected === true}
        onChoose={(key) => choiceOf(key)?.onChoose()}
        content={(option) => (
          <>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{option.label}</span>
              {option.detail ? (
                <>
                  {' '}
                  <span className="block text-sm text-muted-foreground">{option.detail}</span>
                </>
              ) : null}
            </span>
            {option.icon}
          </>
        )}
      />
      {children}
    </div>
  )
}
