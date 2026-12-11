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
    <div role="radiogroup" aria-label={label} className="card flex flex-col overflow-hidden">
      <div className="flex flex-col">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            onClick={() => onChange(option.value)}
            className="flex min-h-12 w-full cursor-pointer items-center gap-3 px-4 text-left text-base text-foreground transition-colors duration-quick hover:duration-0 ease-out shadow-[inset_0_1px_0_var(--color-border)] first:shadow-none hover:bg-foreground/[0.04] focus-visible:-outline-offset-3"
          >
            <span className="min-w-0 flex-1">{option.label}</span>
            {option.value === value ? (
              <Check aria-hidden className="size-5.5 shrink-0" strokeWidth={2} />
            ) : null}
          </button>
        ))}
      </div>
    </div>
  )
}
