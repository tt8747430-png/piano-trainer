import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from './lib/cn'

interface ColourOption<Value extends string> {
  readonly value: Value
  readonly label: string
  readonly swatch: string
}

export function ColourChoice<Value extends string>({
  label,
  value,
  colours,
  onChange,
  children,
}: {
  label: string
  value: Value | null
  colours: readonly ColourOption<Value>[]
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
              'group/colour grid size-11 rounded-control cursor-pointer place-items-center border border-border text-foreground transition-[border-color] duration-quick ease-out hover:border-input data-checked:border-3 data-checked:border-foreground [&_svg]:size-5',
              colour.swatch,
            )}
          >
            <Check aria-hidden className="invisible group-data-checked/colour:visible" />
          </Radio.Root>
        ))}
      </RadioGroup>
      {children}
    </div>
  )
}
