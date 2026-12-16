import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { Check } from 'lucide-react'

export function CheckedRows<V extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: V
  options: readonly { readonly value: V; readonly label: string }[]
  onChange: (value: V) => void
}) {
  return (
    <RadioGroup
      aria-label={label}
      value={value}
      onValueChange={(next) => {
        const picked = options.find((option) => option.value === next)
        if (picked && picked.value !== value) onChange(picked.value)
      }}
      className="card flex flex-col overflow-hidden"
    >
      <div className="flex flex-col">
        {options.map((option) => (
          <Radio.Root
            key={option.value}
            value={option.value}
            className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 text-left text-base text-foreground transition-colors duration-quick hover:duration-0 ease-out line-t first:shadow-none hover:bg-foreground/[0.04] focus-visible:-outline-offset-3"
          >
            <span className="min-w-0 flex-1">{option.label}</span>
            {option.value === value ? (
              <Check aria-hidden className="size-5.5 shrink-0" strokeWidth={2} />
            ) : null}
          </Radio.Root>
        ))}
      </div>
    </RadioGroup>
  )
}
