import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../../lib/cn'
import { useKeyLabel } from '../../lib/note-spelling'
import { useKeyName } from '../../lib/use-key-name'
import { keySignature, signatureKey, type Key } from '@piano/music'
import { KEY_PLACES, KEY_SECTORS, placesApart } from '../key-sectors'
import { WHEEL_SIZE, wheelLabelAt, wheelSector } from '../wheel-sector'
import { OWN_TIP_HOOK } from '../../dom-hooks'
import { KeyStaff } from '../short-staff'

const BAND = [118, 198] as const
const LABEL = 159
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
  const keyLabel = useKeyLabel()
  const [looked, setLooked] = useState<number | null>(null)
  const chosen = value.open ? null : keySignature(value)
  const shown = looked ?? chosen ?? 0
  const near = (count: number) => chosen !== null && placesApart(count, chosen) === 1
  return (
    <div className="@container relative mx-auto aspect-square w-full max-w-88 landscape-phone:max-w-[min(22rem,calc(100dvh-3.25rem))]">
      <svg
        viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
        role="group"
        {...OWN_TIP_HOOK.on('')}
        aria-label={t('key.label')}
        className="absolute inset-0 size-full overflow-visible"
        onPointerLeave={() => setLooked(null)}
      >
        {KEY_SECTORS.map(({ count, at, reach }) => {
          const key = signatureKey(count, value.minor)
          return (
            <path
              key={count}
              d={wheelSector((at - reach) / KEY_PLACES, (at + reach) / KEY_PLACES, BAND)}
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
                    ? 'fill-chosen hover:fill-key-relative'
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
      {KEY_SECTORS.map(({ count, at, shared }) => {
        const key = signatureKey(count, value.minor)
        return (
          <span
            key={count}
            aria-hidden
            className={cn(
              'pointer-events-none absolute flex -translate-1/2 flex-col items-center gap-[0.6cqw] leading-none whitespace-nowrap',
              count === chosen ? 'text-primary-foreground' : 'text-foreground',
            )}
            style={wheelLabelAt(LABEL, at / KEY_PLACES)}
          >
            <span
              className={cn(
                'font-semibold',
                shared ? 'text-[length:4.4cqw]' : 'text-[length:6cqw]',
              )}
            >
              {keyLabel(key)}
            </span>
            <span className="text-[length:max(0.75rem,3.4cqw)] tabular-nums opacity-75">
              {countMark(count)}
            </span>
          </span>
        )
      })}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 low-phone:gap-0 *:pointer-events-auto">
        <KeyStaff count={shown} />
        <p className="max-w-[46cqw] text-center text-xl leading-tight font-semibold text-balance">
          {looked === null && value.open ? t('key.open') : name(signatureKey(shown, value.minor))}
        </p>
        {children ? (
          <div className="mt-1 low-phone:mt-0 w-[45cqw] narrow-phone:w-[51cqw] low-phone:w-[43cqw]">
            {children}
          </div>
        ) : null}
      </div>
    </div>
  )
}
