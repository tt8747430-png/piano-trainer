import { useState, type KeyboardEvent, type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { OWN_TIP_HOOK } from '../../lib/dom-hooks'
import { elementsIn } from '../../lib/elements'
import { useWheelSectors } from '../use-wheel-sectors'
import { WHEEL_SIZE, wheelLabelAt, wheelSector } from '../wheel-sector'

const BAND = [118, 198] as const
const LABEL = { roomy: 159, narrow: 168 } as const
const ROOMY = 0.07

const LOOK = {
  plain: { sector: 'fill-card hover:fill-muted', face: 'text-foreground' },
  near: { sector: 'fill-chosen hover:fill-key-relative', face: 'text-foreground' },
  white: { sector: 'fill-key-white hover:fill-key-relative', face: 'text-ink' },
  black: { sector: 'fill-ink hover:fill-ink/80', face: 'text-paper' },
  chosen: { sector: 'fill-primary', face: 'text-primary-foreground' },
} as const

export interface RingSector<Id extends string | number> {
  readonly id: Id
  readonly name: string
  readonly face: ReactNode
  readonly note?: ReactNode
  readonly look?: Exclude<keyof typeof LOOK, 'chosen'>
  readonly from: number
  readonly to: number
}

const roomy = ({ from, to }: { from: number; to: number }) => to - from > ROOMY

const stepOf = (key: string, at: number, count: number): number | undefined =>
  ({
    ArrowRight: (at + 1) % count,
    ArrowDown: (at + 1) % count,
    ArrowLeft: (at - 1 + count) % count,
    ArrowUp: (at - 1 + count) % count,
    Home: 0,
    End: count - 1,
  })[key]

export function PickerRing<Id extends string | number>({
  label,
  sectors,
  chosen,
  onChoose,
  fills,
  children,
}: {
  label: string
  sectors: readonly RingSector<Id>[]
  chosen: (id: Id) => boolean
  onChoose: (id: Id) => void
  fills: boolean
  children: (looked: Id | null) => ReactNode
}) {
  const { sectorProps, ring } = useWheelSectors()
  const [looked, setLooked] = useState<Id | null>(null)
  const tabStop = sectors.find(({ id }) => chosen(id)) ?? sectors[0]
  const onKeyDown = (event: KeyboardEvent<SVGSVGElement>) => {
    const all = elementsIn(event.currentTarget, '[role=button]', SVGPathElement)
    const at = all.findIndex((each) => each === document.activeElement)
    const next = at < 0 ? undefined : stepOf(event.key, at, all.length)
    if (next === undefined) return
    event.preventDefault()
    all[next]?.focus()
  }
  return (
    <div
      className={cn(
        '@container relative mx-auto aspect-square landscape-phone:max-w-[min(22rem,calc(100dvh-3.25rem))]',
        fills ? 'w-full max-w-88' : 'w-76 max-w-full max-[30rem]:w-full max-[30rem]:max-w-88',
      )}
    >
      <svg
        viewBox={`0 0 ${WHEEL_SIZE} ${WHEEL_SIZE}`}
        role="group"
        {...OWN_TIP_HOOK.on('')}
        aria-label={label}
        className="absolute inset-0 size-full overflow-visible"
        onKeyDown={onKeyDown}
        onPointerLeave={() => setLooked(null)}
      >
        {sectors.map(({ id, name, look = 'plain', from, to }) => (
          <path
            key={id}
            {...sectorProps({
              d: wheelSector(from, to, BAND),
              name,
              pressed: chosen(id),
              onPress: () => onChoose(id),
              onReach: () => setLooked(id),
              onLeave: () => setLooked(null),
            })}
            tabIndex={id === tabStop?.id ? 0 : -1}
            className={cn(
              'cursor-pointer stroke-border outline-none transition-colors duration-quick ease-out hover:duration-0',
              LOOK[chosen(id) ? 'chosen' : look].sector,
            )}
            onPointerEnter={(event) => {
              if (event.pointerType === 'mouse') setLooked(id)
            }}
          />
        ))}
        {ring}
      </svg>
      {sectors.map(({ id, face, note, look = 'plain', from, to }) => (
        <span
          key={id}
          aria-hidden
          className={cn(
            'pointer-events-none absolute flex -translate-1/2 flex-col items-center leading-none font-semibold whitespace-nowrap',
            roomy({ from, to })
              ? 'gap-[0.6cqw] text-[length:6cqw]'
              : 'text-[length:max(0.8125rem,4.4cqw)]',
            LOOK[chosen(id) ? 'chosen' : look].face,
          )}
          style={wheelLabelAt(LABEL[roomy({ from, to }) ? 'roomy' : 'narrow'], (from + to) / 2)}
        >
          {face}
          {note ? (
            <span className="text-[length:max(0.75rem,3.4cqw)] font-normal tabular-nums opacity-75">
              {note}
            </span>
          ) : null}
        </span>
      ))}
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-1 low-phone:gap-0 *:pointer-events-auto">
        {children(looked)}
      </div>
    </div>
  )
}

export function RingName({ children }: { children: ReactNode }) {
  return (
    <p className="max-w-[46cqw] text-center text-xl leading-tight font-semibold text-balance">
      {children}
    </p>
  )
}

export function RingTools({ children }: { children: ReactNode }) {
  return <div className="flex w-[50cqw] flex-col items-center">{children}</div>
}
