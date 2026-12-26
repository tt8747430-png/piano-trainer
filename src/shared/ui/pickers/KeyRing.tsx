import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { keySignature, printedNote, signatureKey, type Key } from '@/shared/lib/music'
import { WHEEL_SIZE, wheelLabelAt, wheelSector } from '../wheel-sector'
import { OWN_TIP_HOOK } from '../dom-hooks'
import { KeyStaff } from './picker-pictures'

const PLACES = 12
const HALF = 0.25
const BAND = [118, 198] as const
const LABEL = 159
const WHOLE = [0, 1, 2, 3, 4, -4, -3, -2, -1] as const
const SHARED = [
  [5, -7],
  [6, -6],
  [7, -5],
] as const

interface Sector {
  readonly count: number
  readonly at: number
  readonly reach: number
}

const SECTORS: readonly Sector[] = [
  ...WHOLE.map((count) => ({ count, at: count, reach: 0.5 })),
  ...SHARED.flatMap(([sharps, flats]) => [
    { count: sharps, at: sharps - HALF, reach: HALF },
    { count: flats, at: sharps + HALF, reach: HALF },
  ]),
].toSorted((a, b) => ((a.at + PLACES) % PLACES) - ((b.at + PLACES) % PLACES))

const placeOf = (count: number) => (count + PLACES) % PLACES
const apart = (a: number, b: number) => {
  const steps = Math.abs(placeOf(a) - placeOf(b))
  return Math.min(steps, PLACES - steps)
}
const countMark = (count: number) =>
  count === 0 ? null : `${Math.abs(count)}${count > 0 ? '♯' : '♭'}`

export function KeyRing({
  value,
  onChoose,
  children,
}: {
  value: Key
  onChoose: (key: Key) => void
  children?: ReactNode
}) {
  const { t } = useTranslation('music')
  const name = useKeyName()
  const [looked, setLooked] = useState<number | null>(null)
  const chosen = value.open ? null : keySignature(value)
  const shown = looked ?? chosen ?? 0
  const near = (count: number) => chosen !== null && apart(count, chosen) === 1
  return (
    <div className="@container relative mx-auto aspect-square w-full max-w-88">
      <svg
        viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
        role="group"
        {...OWN_TIP_HOOK.on('')}
        aria-label={t('key.label')}
        className="absolute inset-0 size-full overflow-visible"
        onPointerLeave={() => setLooked(null)}
      >
        {SECTORS.map(({ count, at, reach }) => {
          const key = signatureKey(count, value.minor)
          return (
            <path
              key={count}
              d={wheelSector((at - reach) / PLACES, (at + reach) / PLACES, BAND)}
              role="button"
              tabIndex={0}
              aria-label={name(key)}
              aria-pressed={count === chosen}
              strokeWidth={1.2}
              className={cn(
                'cursor-pointer stroke-border outline-none transition-colors duration-quick ease-out hover:duration-0 focus-visible:stroke-ring focus-visible:stroke-[3]',
                count === chosen
                  ? 'fill-primary'
                  : near(count)
                    ? 'fill-wheel-near hover:fill-wheel-relative'
                    : 'fill-card hover:fill-muted',
              )}
              onPointerEnter={(event) => {
                if (event.pointerType === 'mouse') setLooked(count)
              }}
              onFocus={(event) => {
                if (event.currentTarget.matches(':focus-visible')) setLooked(count)
              }}
              onBlur={() => setLooked(null)}
              onClick={() => onChoose(key)}
              onKeyDown={(event: KeyboardEvent) => {
                if (event.key !== 'Enter' && event.key !== ' ') return
                event.preventDefault()
                onChoose(key)
              }}
            />
          )
        })}
      </svg>
      {SECTORS.map(({ count, at, reach }) => {
        const key = signatureKey(count, value.minor)
        return (
          <span
            key={count}
            aria-hidden
            className={cn(
              'pointer-events-none absolute flex -translate-1/2 flex-col items-center gap-[0.6cqw] leading-none whitespace-nowrap',
              count === chosen ? 'text-primary-foreground' : 'text-foreground',
            )}
            style={wheelLabelAt(LABEL, at / PLACES)}
          >
            <span
              className={cn(
                'font-bold',
                reach === HALF ? 'text-[length:4.4cqw]' : 'text-[length:6cqw]',
              )}
            >
              {printedNote(key.tonic)}
              {key.minor ? 'm' : null}
            </span>
            <span className="text-[length:3.4cqw] tabular-nums opacity-75">{countMark(count)}</span>
          </span>
        )
      })}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 *:pointer-events-auto">
        <KeyStaff count={shown} />
        <p className="max-w-[46cqw] text-center font-display text-xl leading-tight font-semibold text-balance">
          {looked === null && value.open ? t('key.open') : name(signatureKey(shown, value.minor))}
        </p>
        {children ? <div className="mt-1 w-[45cqw] narrow-phone:w-[51cqw]">{children}</div> : null}
      </div>
    </div>
  )
}
