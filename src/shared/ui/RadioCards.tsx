import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

export interface RadioCard<V extends string> {
  readonly value: V
  readonly label: string
  readonly picture?: ReactNode
  readonly children?: ReactNode
  readonly open?: boolean
}

export function RadioCards<V extends string>({
  label,
  value,
  cards,
  disabled = false,
  onChange,
}: {
  label: string
  value: V
  cards: readonly RadioCard<V>[]
  disabled?: boolean
  onChange: (value: V) => void
}) {
  const across = cards.every((card) => card.children === undefined)
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        const picked = cards.find((card) => card.value === next)
        if (picked && picked.value !== value) onChange(picked.value)
      }}
      className={cn(
        'gap-2 data-disabled:opacity-50',
        across ? 'grid grid-cols-2' : 'flex flex-col',
      )}
    >
      {cards.map((card) => {
        const chosen = card.value === value
        return (
          <div
            key={card.value}
            className={cn(
              'overflow-hidden',
              'rounded-card',
              chosen
                ? 'bg-chosen-honey ring-2 ring-honey-ring [--color-hairline:color-mix(in_oklab,var(--color-honey-ring)_30%,transparent)]'
                : 'bg-card ring-1 ring-hairline',
            )}
          >
            <Radio.Root
              value={card.value}
              className={cn(
                'flex w-full cursor-default items-center gap-3 py-2 pe-4 text-left select-none focus-visible:-outline-offset-3',
                across ? 'min-h-14' : card.picture === undefined ? 'min-h-12' : 'min-h-16',
                card.picture === undefined ? 'ps-4' : 'ps-2',
              )}
            >
              {card.picture === undefined ? null : (
                <span
                  aria-hidden
                  className={cn(
                    'grid flex-none place-items-center bg-card text-foreground ring-1 ring-border',
                    across
                      ? 'h-10 w-11 rounded-control [&_svg]:size-5.5'
                      : 'h-12 w-16 rounded-control',
                  )}
                >
                  {card.picture}
                </span>
              )}
              <span className="min-w-0 flex-1 text-base font-semibold text-pretty">
                {card.label}
              </span>
              <span
                aria-hidden
                className={cn(
                  'grid size-5.5 flex-none place-items-center rounded-pill',
                  chosen
                    ? 'bg-honey-ring text-card'
                    : 'shadow-[inset_0_0_0_2px_var(--color-border)]',
                )}
              >
                {chosen ? <Check className="size-3.5" strokeWidth={3} /> : null}
              </span>
            </Radio.Root>
            {(chosen || card.open) && card.children ? (
              <div className="flex flex-col rows-hairline border-t border-hairline">
                {card.children}
              </div>
            ) : null}
          </div>
        )
      })}
    </RadioGroup>
  )
}
