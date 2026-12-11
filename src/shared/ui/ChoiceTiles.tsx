import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib'

const TILE =
  'min-w-0 cursor-default rounded-control bg-card text-foreground ring-1 ring-border transition-colors duration-quick hover:duration-0 select-none hover:not-aria-checked:bg-muted aria-checked:bg-foreground aria-checked:text-background data-disabled:opacity-50'

export function ChoiceTiles<V extends string | number>({
  label,
  value,
  options,
  onChange,
  tile,
  name,
  className,
  tileClassName,
  bare = false,
}: {
  label: string
  value: V | null
  options: readonly V[]
  onChange: (value: V) => void
  tile: (option: V, chosen: boolean) => ReactNode
  name?: (option: V) => string
  className?: string
  tileClassName?: string
  bare?: boolean
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const picked = options.find((option) => option === next)
        if (picked !== undefined && picked !== value) onChange(picked)
      }}
      className={className}
    >
      {options.map((option) => {
        const chosen = option === value
        return (
          <Radio.Root
            key={option}
            value={option}
            aria-label={name?.(option)}
            onClick={chosen ? () => onChange(option) : undefined}
            className={cn(!bare && TILE, 'focus-visible:-outline-offset-3', tileClassName)}
          >
            {tile(option, chosen)}
          </Radio.Root>
        )
      })}
    </RadioGroup>
  )
}
