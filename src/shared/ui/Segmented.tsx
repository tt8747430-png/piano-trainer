import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useId } from 'react'
import { cn } from '@/shared/lib'
import { optionName, type Option, type OptionValue } from './option'

export function Segmented<V extends OptionValue>({
  label,
  value,
  options,
  onChange,
  disabled = false,
  compact = false,
}: {
  label: string
  value: V | null
  options: readonly Option<V>[]
  onChange: (value: V) => void
  disabled?: boolean
  compact?: boolean
}) {
  const id = useId()
  const crowded =
    options.length >= 4 || options.reduce((sum, option) => sum + option.label.length, 0) > 24
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        const picked = options.find((option) => option.value === next)
        if (picked && picked.value !== value) onChange(picked.value)
      }}
      className={cn(
        'w-full gap-0.5 bg-muted p-0.5',
        options.length > 5
          ? 'grid grid-cols-4'
          : options.length === 5 &&
              options.reduce((sum, option) => sum + option.label.length, 0) > 20
            ? 'grid grid-cols-6 *:col-span-2 *:nth-last-[-n+2]:col-span-3'
            : 'grid auto-cols-[minmax(max-content,1fr)] grid-flow-col',
        compact ? 'rounded-pill' : 'rounded-control',
      )}
    >
      {options.map((option, index) => {
        const why = option.reason ? `${id}-why-${index}` : undefined
        return (
          <Radio.Root
            key={String(option.value)}
            value={option.value}
            aria-label={optionName(option) ?? (option.detail ? option.label : undefined)}
            aria-describedby={
              [why, option.detail ? `${id}-detail-${index}` : undefined]
                .filter(Boolean)
                .join(' ') || undefined
            }
            title={option.reason}
            disabled={option.reason !== undefined}
            className={cn(
              'inline-flex min-h-11 min-w-11 flex-1 cursor-default flex-col items-center justify-center gap-1 px-2 py-1 text-center text-sm leading-tight font-medium whitespace-nowrap text-foreground select-none transition-colors duration-quick hover:duration-0 ease-out focus-visible:-outline-offset-3 data-checked:bg-card data-checked:font-semibold data-checked:elevation-thumb data-disabled:opacity-50',
              crowded && 'max-sm:px-1',
              compact ? 'rounded-pill' : 'rounded-thumb',
              compact &&
                'relative min-h-8 py-0.5 text-sm whitespace-nowrap before:absolute before:-inset-y-1.5 before:inset-x-0 before:content-[""]',
            )}
          >
            {option.icon}
            {option.label}
            {option.detail ? (
              <span
                id={`${id}-detail-${index}`}
                className="text-sm font-normal text-muted-foreground"
              >
                {option.detail}
              </span>
            ) : null}
            {why ? (
              <span id={why} hidden>
                {option.reason}
              </span>
            ) : null}
          </Radio.Root>
        )
      })}
    </RadioGroup>
  )
}
