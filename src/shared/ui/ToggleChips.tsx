import { cn } from '@/shared/lib'
import { optionName, type Option, type OptionValue } from './option'
import { Toggle } from './primitives/toggle'

export function ToggleChips<V extends OptionValue>({
  label,
  value,
  options,
  onChange,
  className,
  disabled = false,
}: {
  label: string
  value: readonly V[]
  options: readonly Option<V>[]
  onChange: (value: V[]) => void
  disabled?: boolean
  className?: string
}) {
  return (
    <div role="group" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {options.map((option) => (
        <Toggle
          key={String(option.value)}
          aria-label={optionName(option)}
          pressed={!disabled && value.includes(option.value)}
          disabled={disabled}
          onPressedChange={(on) =>
            onChange(
              options
                .filter((each) => (each.value === option.value ? on : value.includes(each.value)))
                .map((each) => each.value),
            )
          }
          className="min-w-14 text-muted-foreground aria-pressed:text-foreground"
        >
          {option.label}
        </Toggle>
      ))}
    </div>
  )
}
