import type { CSSProperties } from 'react'
import { cn } from '../lib/cn'

export interface WeekKey {
  readonly id: string
  readonly letter: string
  readonly said: string
  readonly figure: string | null
  readonly share: number
  readonly today: boolean
}

const BLACK_KEYS_AFTER = [1, 2, 4, 5, 6]

export function WeekKeys({ days, className }: { days: readonly WeekKey[]; className?: string }) {
  return (
    <div
      data-slot="week-keys"
      className={cn(
        'overflow-hidden rounded-control border border-ink bg-ink text-ink tabular-nums',
        className,
      )}
    >
      <div aria-hidden className="key-felt" />
      <div className="relative">
        <ol className="flex h-36 gap-px lg:h-44">
          {days.map(({ id, letter, said, figure, share, today }) => (
            <li
              key={id}
              aria-label={said}
              aria-current={today ? 'date' : undefined}
              className="relative flex min-w-0 flex-1 flex-col items-center justify-end gap-0.5 overflow-hidden rounded-b-inner bg-key-white pb-1.5"
            >
              <span
                aria-hidden
                className={cn(
                  'absolute inset-x-0 bottom-0 h-(--share)',
                  today ? 'bg-tint-orange-solid' : 'bg-tint-orange-solid/60',
                )}
                style={
                  {
                    '--share': `${Math.min(1, Math.max(0, share)) * 100}%`,
                  } satisfies CSSProperties & Record<'--share', string>
                }
              />
              {figure ? (
                <span aria-hidden className="relative text-sm leading-none font-semibold">
                  {figure}
                </span>
              ) : null}
              <span
                aria-hidden
                className={cn(
                  'relative grid h-5 min-w-5 place-items-center rounded-inner px-1 text-xs font-semibold',
                  today && 'bg-ink text-paper',
                )}
              >
                {letter}
              </span>
            </li>
          ))}
        </ol>
        {BLACK_KEYS_AFTER.map((white) => (
          <span
            key={white}
            aria-hidden
            className="absolute top-0 h-[56%] w-[8.4%] -translate-x-1/2 rounded-b-inner bg-ink"
            style={{ left: `${(white / 7) * 100}%` }}
          />
        ))}
      </div>
    </div>
  )
}
