import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import { useId, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { MusicView } from '@/entities/settings'
import { cn, LAPTOP, reasonsByName, useMediaQuery } from '@piano/ui/lib'

const THUMBS: Record<MusicView, ReactNode> = {
  sheet: (
    <>
      {[12, 18, 24, 30, 36].map((y) => (
        <path key={y} d={`M10 ${y}h100`} stroke="currentColor" strokeWidth="1" opacity=".55" />
      ))}
      <ellipse cx="34" cy="27" rx="4" ry="3" fill="currentColor" />
      <path d="M38 27V9" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="58" cy="21" rx="4" ry="3" fill="currentColor" />
      <path d="M62 21V5" stroke="currentColor" strokeWidth="1.4" />
      <ellipse cx="82" cy="30" rx="4" ry="3" fill="currentColor" />
      <path d="M86 30V13" stroke="currentColor" strokeWidth="1.4" />
      <path d="M100 12v24" stroke="currentColor" strokeWidth="1.2" />
    </>
  ),
  diagrams: (
    <>
      {[12, 64].map((x) => (
        <g key={x}>
          <rect
            x={x}
            y="8"
            width="44"
            height="30"
            rx="3"
            strokeWidth="1.2"
            className="fill-key-white stroke-ink"
          />
          {[0, 1, 3, 4, 5].map((i) => (
            <rect
              key={i}
              x={x + ((i + 1) * 44) / 7 - 2}
              y="8"
              width="4"
              height="17"
              className="fill-ink"
            />
          ))}
        </g>
      ))}
      <text x="34" y="50" fontSize="10" fontWeight="600" textAnchor="middle" fill="currentColor">
        G
      </text>
      <text x="86" y="50" fontSize="10" fontWeight="600" textAnchor="middle" fill="currentColor">
        C
      </text>
    </>
  ),
  grid: (
    <>
      {[...'GGCGGGDD'].map((chord, at) => {
        const column = at % 4
        const row = Math.floor(at / 4)
        return (
          <g key={at}>
            <rect
              x={10 + column * 26}
              y={6 + row * 22}
              width="22"
              height="18"
              rx="3"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.1"
            />
            <text
              x={21 + column * 26}
              y={19 + row * 22}
              fontSize="9"
              fontWeight="600"
              textAnchor="middle"
              fill="currentColor"
            >
              {chord}
            </text>
          </g>
        )
      })}
    </>
  ),
  lyrics: (
    <>
      {(
        [
          [12, 12, 'G'],
          [52, 12, 'C'],
          [88, 12, 'G'],
          [20, 34, 'D'],
          [70, 34, 'G'],
        ] as const
      ).map(([x, y, chord]) => (
        <text key={`${x}-${y}`} x={x} y={y} fontSize="8" fontWeight="700" fill="currentColor">
          {chord}
        </text>
      ))}
      <rect x="12" y="16" width="96" height="5" rx="2.5" fill="currentColor" opacity=".55" />
      <rect x="12" y="38" width="76" height="5" rx="2.5" fill="currentColor" opacity=".55" />
    </>
  ),
}

const ORDER = ['sheet', 'diagrams', 'grid', 'lyrics'] as const satisfies readonly MusicView[]

export function ViewCards({
  value,
  reasons = {},
  onChange,
}: {
  value: MusicView
  reasons?: Partial<Record<MusicView, string>>
  onChange: (view: MusicView) => void
}) {
  const { t } = useTranslation('player')
  const laptop = useMediaQuery(LAPTOP)
  const whyId = useId()
  const said = reasonsByName(
    ORDER.map((view) => ({ label: t(`views.short.${view}`), reason: reasons[view] })),
  )
  return (
    <div className="flex flex-col gap-2">
      <RadioGroup
        aria-label={t('views.label')}
        value={value}
        onValueChange={(next) => {
          const view = ORDER.find((each) => each === next)
          if (view && view !== value && reasons[view] === undefined) onChange(view)
        }}
        className="grid grid-cols-2 gap-3"
      >
        {ORDER.map((view) => {
          const on = view === value
          const reason = reasons[view]
          return (
            <Radio.Root
              key={view}
              value={view}
              disabled={reason !== undefined}
              aria-describedby={reason === undefined ? undefined : whyId}
              className={cn(
                'flex min-h-24 cursor-pointer flex-col gap-1.5 rounded-control bg-card px-2.5 pt-2.5 pb-2 text-left font-medium',
                laptop ? 'text-sm/5' : 'text-base/5',
                on ? 'chosen-picture' : 'line-in',
                reason !== undefined && 'cursor-not-allowed opacity-50',
              )}
            >
              <svg
                viewBox="0 0 120 52"
                width="100%"
                height="52"
                aria-hidden
                className="block text-muted-foreground"
              >
                {THUMBS[view]}
              </svg>
              {t(`views.short.${view}`)}
            </Radio.Root>
          )
        })}
      </RadioGroup>
      {said ? (
        <p id={whyId} className="text-sm text-pretty whitespace-pre-line text-muted-foreground">
          {said}
        </p>
      ) : null}
    </div>
  )
}
