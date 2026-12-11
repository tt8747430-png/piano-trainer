import { useId } from 'react'

const BOX =
  'box-border w-full rounded-thumb border-0 bg-card px-3 text-base text-foreground shadow-[0_0_0_1px_var(--color-border)] outline-none placeholder:text-muted-foreground/60'

export function DialogField({
  label,
  value,
  onValue,
  placeholder,
  maxLength,
  rows,
  autoFocus = false,
}: {
  label: string
  value: string
  onValue: (value: string) => void
  placeholder?: string
  maxLength?: number
  rows?: number
  autoFocus?: boolean
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="mx-1 text-footnote font-semibold text-muted-foreground">
        {label}
      </label>
      {rows ? (
        <textarea
          id={id}
          rows={rows}
          autoFocus={autoFocus}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          autoCapitalize="sentences"
          onChange={(event) => onValue(event.target.value)}
          className={`${BOX} resize-y py-2.5`}
        />
      ) : (
        <input
          id={id}
          autoFocus={autoFocus}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          autoCapitalize="words"
          autoComplete="off"
          enterKeyHint="next"
          onChange={(event) => onValue(event.target.value)}
          className={`${BOX} h-11`}
        />
      )}
    </div>
  )
}
