import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check, type LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

const SIZES = {
  default: 'size-11 rounded-control',
  large: 'size-13 rounded-card',
} as const

export interface ColourOption<Value extends string> {
  readonly value: Value
  readonly label: string
  readonly swatch: string
}

export function ColourChoice<Value extends string>({
  label,
  value,
  colours,
  size = 'default',
  icon: Icon,
  onChange,
  children,
}: {
  label: string
  value: Value | null
  colours: readonly ColourOption<Value>[]
  size?: keyof typeof SIZES
  icon?: LucideIcon
  onChange: (value: Value) => void
  children?: ReactNode
}) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <RadioGroup
        aria-label={label}
        value={value}
        onValueChange={(next: Value | null) => {
          if (next !== null) onChange(next)
        }}
        className="contents"
      >
        {colours.map((colour) => (
          <Radio.Root
            key={colour.value}
            value={colour.value}
            aria-label={colour.label}
            title={colour.label}
            className={cn(
              'group/colour grid cursor-pointer place-items-center border border-border text-foreground transition-[border-color] duration-quick ease-out hover:border-input data-checked:border-2 data-checked:border-chosen-edge [&_svg]:size-5',
              SIZES[size],
              colour.swatch,
            )}
          >
            {Icon ? (
              <Icon aria-hidden />
            ) : (
              <Check aria-hidden className="invisible group-data-checked/colour:visible" />
            )}
          </Radio.Root>
        ))}
      </RadioGroup>
      {children}
    </div>
  )
}
