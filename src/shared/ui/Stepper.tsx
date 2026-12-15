import { Minus, Plus } from 'lucide-react'
import { useId, useState } from 'react'
import { cn } from '@/shared/lib'
import { Input } from './primitives/input'

export function Stepper({
  label,
  value,
  min,
  max,
  step = 1,
  format = String,
  typed = false,
  disabled = false,
  wide = false,
  onChange,
  decrease,
  increase,
}: {
  label: string
  value: number
  min: number
  max: number
  step?: number
  format?: (value: number) => string
  typed?: boolean
  disabled?: boolean
  wide?: boolean
  onChange: (value: number) => void
  decrease: string
  increase: string
}) {
  const [draft, setDraft] = useState<string | null>(null)
  const said = useId()
  const commit = () => {
    if (draft === null) return
    const read = Number.parseInt(draft, 10)
    if (Number.isFinite(read)) onChange(Math.min(max, Math.max(min, read)))
    setDraft(null)
  }
  const button = (by: -1 | 1) => {
    const name = by < 0 ? decrease : increase
    const next = value + by * step
    const Icon = by < 0 ? Minus : Plus
    return (
      <button
        type="button"
        aria-label={name}
        title={name}
        disabled={disabled || (by < 0 ? value <= min : value >= max)}
        onClick={() => onChange(Math.min(max, Math.max(min, next)))}
        className="flex size-11 shrink-0 items-center justify-center rounded-control text-foreground transition-colors hover:bg-muted disabled:text-muted-foreground/50 disabled:hover:bg-transparent [&_svg]:size-5"
      >
        <Icon aria-hidden />
      </button>
    )
  }
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 items-center rounded-control bg-card ring-1 ring-border"
    >
      {button(-1)}
      {typed ? (
        <>
          <Input
            inputMode="numeric"
            enterKeyHint="done"
            disabled={disabled}
            aria-label={label}
            aria-describedby={said}
            value={draft ?? String(value)}
            onChange={(event) => setDraft(event.target.value.replace(/\D/g, '').slice(0, 4))}
            onBlur={commit}
            onKeyDown={(event) => {
              if (event.key === 'Enter') {
                event.preventDefault()
                commit()
              }
            }}
            className="h-11 w-16 rounded-none border-0 bg-transparent px-0 text-center text-subhead font-semibold tabular-nums shadow-none"
          />
          <span id={said} hidden>
            {format(value)}
          </span>
        </>
      ) : (
        <output
          aria-live="polite"
          className={cn(
            'text-center text-subhead font-semibold whitespace-nowrap tabular-nums',
            wide ? 'min-w-24' : 'min-w-16',
          )}
        >
          {format(value)}
        </output>
      )}
      {button(1)}
    </div>
  )
}
