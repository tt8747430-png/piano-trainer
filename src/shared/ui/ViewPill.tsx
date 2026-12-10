import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib'

export interface PillView<V extends string> {
  readonly value: V
  readonly label: string
  readonly icon?: LucideIcon | undefined
  readonly reason?: string | undefined
}

export function ViewPill<V extends string>({
  label,
  value,
  views,
  onChange,
}: {
  label: string
  value: V
  views: readonly PillView<V>[]
  onChange: (value: V) => void
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const picked = views.find((view) => view.value === next)
        if (picked && picked.value !== value) onChange(picked.value)
      }}
      className="flex items-center rounded-pill glass"
    >
      {views.map(({ value: each, label: name, icon: Icon, reason }) => (
        <Radio.Root
          key={each}
          value={each}
          aria-label={name}
          title={reason ?? name}
          disabled={reason !== undefined}
          className={cn(
            'inline-flex h-11 min-w-11 cursor-default items-center justify-center gap-2 rounded-pill text-subhead font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 hover:duration-0 ease-out select-none',
            'hover:not-data-checked:text-foreground data-checked:bg-foreground data-checked:font-semibold data-checked:text-background data-disabled:opacity-50',
            Icon ? 'px-3.5 sm:min-w-19 sm:px-4.5' : 'min-w-16.25 px-2',
          )}
        >
          {Icon ? <Icon aria-hidden className="size-5 sm:hidden" /> : null}
          <span className={Icon ? 'max-sm:hidden' : undefined}>{name}</span>
        </Radio.Root>
      ))}
    </RadioGroup>
  )
}
