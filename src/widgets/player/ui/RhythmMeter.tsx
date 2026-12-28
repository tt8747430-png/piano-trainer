import { signedMs } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { TAP_CLOSE, TAP_ON_TIME, type RhythmRun, type TapVerdict } from '@/features/playback'
import { cn } from '@piano/ui/lib'

const SPAN_MS = 160
const SWING_DEG = 62
const R = 96
const CX = 120
const CY = 112
const TRAIL = 6

const angleOf = (offsetMs: number) =>
  (Math.max(-SPAN_MS, Math.min(SPAN_MS, offsetMs)) / SPAN_MS) * SWING_DEG

function point(deg: number, radius: number) {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: CX + radius * Math.cos(rad), y: CY + radius * Math.sin(rad) }
}

function arc(fromDeg: number, toDeg: number, radius = R) {
  const from = point(fromDeg, radius)
  const to = point(toDeg, radius)
  return `M ${from.x} ${from.y} A ${radius} ${radius} 0 0 1 ${to.x} ${to.y}`
}

const WORD: Readonly<Record<TapVerdict, string>> = {
  onTime: 'var(--tint-green-text)',
  close: 'var(--tint-green-text)',
  early: 'var(--tint-yellow-text)',
  late: 'var(--tint-yellow-text)',
  missed: 'var(--muted-foreground)',
}

const INK: Readonly<Record<TapVerdict, string>> = {
  onTime: 'var(--tint-green-solid)',
  close: 'var(--tint-green-solid)',
  early: 'var(--tint-yellow-solid)',
  late: 'var(--tint-yellow-solid)',
  missed: 'var(--muted-foreground)',
}

export function RhythmMeter({ run, className }: { run: RhythmRun | null; className?: string }) {
  const { t } = useTranslation('player')
  const last = run?.last ?? null
  const offsetMs = last?.offset === null || last === null ? null : Math.round(last.offset * 1000)
  const trail = (run?.judgement.onsets ?? [])
    .flatMap((each) => (each.offset === null ? [] : [Math.round(each.offset * 1000)]))
    .slice(-TRAIL - 1, -1)
  const onTime = angleOf(TAP_ON_TIME * 1000)
  const close = angleOf(TAP_CLOSE * 1000)
  const ticks = [-SPAN_MS, -100, -40, 0, 40, 100, SPAN_MS]
  return (
    <figure
      className={cn(
        'flex flex-col items-center gap-1 landscape-phone:flex-row short-window:flex-row landscape-phone:justify-center short-window:justify-center landscape-phone:gap-3 short-window:gap-3',
        className,
      )}
      aria-label={t('rhythm.meter')}
    >
      <svg
        viewBox="0 0 240 124"
        className="h-auto w-56 landscape-phone:w-28 short-window:w-28 landscape-phone:shrink-0 short-window:shrink-0 lg:w-64"
        aria-hidden
      >
        <path
          d={arc(-SWING_DEG, SWING_DEG)}
          fill="none"
          stroke="var(--hairline)"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d={arc(-close, close)}
          fill="none"
          stroke="var(--tint-green-strong)"
          strokeWidth={10}
        />
        <path
          d={arc(-onTime, onTime)}
          fill="none"
          stroke="var(--tint-green-solid)"
          strokeWidth={10}
        />
        {ticks.map((ms) => {
          const deg = angleOf(ms)
          const inner = point(deg, R - 14)
          const outer = point(deg, R - 9)
          return (
            <line
              key={ms}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke="var(--muted-foreground)"
              strokeWidth={ms === 0 ? 2 : 1}
            />
          )
        })}
        {trail.map((ms, index) => {
          const dot = point(angleOf(ms), R)
          return (
            <circle
              key={`${index}:${ms}`}
              cx={dot.x}
              cy={dot.y}
              r={3}
              fill="var(--foreground)"
              opacity={(index + 1) / (trail.length + 2)}
            />
          )
        })}
        <g
          className="transition-transform duration-quick ease-out"
          style={{
            transform: `rotate(${offsetMs === null ? 0 : angleOf(offsetMs)}deg)`,
            transformOrigin: `${CX}px ${CY}px`,
          }}
        >
          <line
            x1={CX}
            y1={CY}
            x2={CX}
            y2={CY - R + 2}
            stroke={last ? INK[last.verdict] : 'var(--muted-foreground)'}
            strokeWidth={3}
            strokeLinecap="round"
          />
        </g>
        <circle cx={CX} cy={CY} r={6} fill="var(--foreground)" />
        <text
          x={point(-SWING_DEG, R).x}
          y={CY + 10}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px] font-semibold landscape-phone:hidden short-window:hidden"
        >
          {t('rhythm.verdict.early')}
        </text>
        <text
          x={point(SWING_DEG, R).x}
          y={CY + 10}
          textAnchor="middle"
          className="fill-muted-foreground text-[11px] font-semibold landscape-phone:hidden short-window:hidden"
        >
          {t('rhythm.verdict.late')}
        </text>
      </svg>
      <figcaption
        aria-live="polite"
        className="flex min-h-7 items-baseline gap-2 text-lg leading-natural font-semibold tabular-nums"
      >
        {last && offsetMs !== null ? (
          <>
            <span style={{ color: WORD[last.verdict] }}>{t(`rhythm.verdict.${last.verdict}`)}</span>
            <span className="text-subhead text-muted-foreground">
              {signedMs(offsetMs)} {t('rhythm.ms')}
            </span>
          </>
        ) : (
          <span className="pb-1 text-center text-subhead font-normal text-balance text-muted-foreground landscape-phone:pb-0 short-window:pb-0 landscape-phone:text-footnote short-window:text-footnote landscape-phone:leading-tight short-window:leading-tight">
            {t('rhythm.ready')}
          </span>
        )}
      </figcaption>
    </figure>
  )
}
