import type { ReactNode } from 'react'
import type { KeyboardEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { useKeyName } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import {
  keySignature,
  keySymbol,
  printedSymbol,
  signatureKey,
  type CircleRing,
  type Key,
} from '@/shared/lib/music'
import {
  KEY_PLACES,
  KEY_SECTORS,
  placesApart,
  WHEEL_SIZE,
  wheelLabelAt,
  wheelSector,
} from '@/shared/ui'

const BAND: Readonly<Record<CircleRing, readonly [number, number]>> = {
  major: [128, 198],
  minor: [74, 128],
}
const LABEL: Readonly<Record<CircleRing, number>> = { major: 163, minor: 101 }
const SHARED_LABEL: Readonly<Record<CircleRing, number>> = { major: 163, minor: 110 }
const TEXT: Readonly<Record<CircleRing, readonly [whole: string, shared: string]>> = {
  major: ['text-[length:6cqw] font-bold', 'text-[length:4.4cqw] font-bold'],
  minor: ['text-[length:3.75cqw]', 'text-[length:3.1cqw]'],
}
const RINGS: readonly CircleRing[] = ['major', 'minor']

export function KeyWheel({
  label,
  value,
  onChoose,
  children,
}: {
  label: string
  value: Key
  onChoose: (key: Key) => void
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  const name = useKeyName()
  const chosen = keySignature(value)
  const ring: CircleRing = value.minor ? 'minor' : 'major'
  const fill = (count: number, at: CircleRing) => {
    if (count === chosen) {
      if (at === ring) return 'fill-primary'
      return at === 'major' ? 'fill-wheel-near' : 'fill-wheel-relative'
    }
    if (placesApart(count, chosen) === 1)
      return at === 'major' ? 'fill-wheel-near' : 'fill-wheel-near-inner'
    return at === 'major' ? 'fill-card' : 'fill-background'
  }
  const ink = (count: number, at: CircleRing) => {
    if (count === chosen && (at === ring || at === 'minor')) return 'text-primary-foreground'
    return at === 'major' ? 'text-foreground' : 'text-muted-foreground'
  }
  return (
    <div className="@container relative mx-auto aspect-square w-full max-w-[min(40rem,calc(100dvh-12rem))] landscape-phone:max-w-[calc(100dvh-7rem)]">
      <svg
        viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
        role="group"
        aria-label={t('labelled', { label, value: name(value) })}
        className="absolute inset-0 size-full"
      >
        {RINGS.flatMap((at) =>
          KEY_SECTORS.map(({ count, at: place, reach }) => {
            const key = signatureKey(count, at === 'minor')
            const on = count === chosen && at === ring
            return (
              <path
                key={`${at}${count}`}
                d={wheelSector(
                  (place - reach) / KEY_PLACES,
                  (place + reach) / KEY_PLACES,
                  BAND[at],
                )}
                role="button"
                tabIndex={0}
                aria-label={name(key)}
                aria-pressed={on}
                strokeWidth={1.2}
                className={cn(
                  'cursor-pointer stroke-border outline-none focus-visible:stroke-ring focus-visible:stroke-[3]',
                  fill(count, at),
                )}
                onClick={() => onChoose(key)}
                onKeyDown={(event: KeyboardEvent) => {
                  if (event.key !== 'Enter' && event.key !== ' ') return
                  event.preventDefault()
                  onChoose(key)
                }}
              />
            )
          }),
        )}
        <circle
          cx={200}
          cy={200}
          r={74}
          strokeWidth={1.2}
          className="fill-background stroke-border"
        />
      </svg>
      {RINGS.flatMap((at) =>
        KEY_SECTORS.map(({ count, at: place, shared }) => {
          return (
            <span
              key={`${at}${count}`}
              aria-hidden
              className={cn(
                'pointer-events-none absolute -translate-1/2 whitespace-nowrap',
                TEXT[at][shared ? 1 : 0],
                ink(count, at),
              )}
              style={wheelLabelAt((shared ? SHARED_LABEL : LABEL)[at], place / KEY_PLACES)}
            >
              {printedSymbol(keySymbol(signatureKey(count, at === 'minor')))}
            </span>
          )
        }),
      )}
      {children ? (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-0.5 text-center">
          {children}
        </div>
      ) : null}
    </div>
  )
}
