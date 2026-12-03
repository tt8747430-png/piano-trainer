import { useId } from 'react'

const BOX =
  'box-border w-full rounded-[10px] border-0 bg-card px-3 text-base text-foreground shadow-[0_0_0_1px_var(--color-border)] outline-none placeholder:text-muted-foreground/60'

/**
 * A field of a form (the kit's credits fields, `_IN` and `_TXT`): its name over it in 13 semibold soft
 * ink, 4 in and 6 above; the field 44 tall, 10 round, on the card's paper ringed in the hairline, its
 * words 12 in at 16. `rows` makes it a text of several lines, capitalised by sentence, that grows as
 * it is dragged; a line capitalises its words and steps Next (Flat's credits).
 */
export function DialogField({
  label,
  value,
  onValue,
  placeholder,
  maxLength,
  rows,
}: {
  label: string
  value: string
  onValue: (value: string) => void
  placeholder?: string
  maxLength?: number
  rows?: number
}) {
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="mx-1 text-[13px] font-semibold text-muted-foreground">
        {label}
      </label>
      {rows ? (
        <textarea
          id={id}
          rows={rows}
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
