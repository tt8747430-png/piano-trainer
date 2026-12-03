import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { MusicView } from '@/entities/settings'
import { cn } from '@/shared/lib'

/** Each view's picture, drawn in soft ink as the board's `_THUMBS` (120 × 52). */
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
            fill="none"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          {[0, 1, 3, 4, 5].map((i) => (
            <rect key={i} x={x + 5 + i * 7} y="8" width="4" height="17" fill="currentColor" />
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

/** The views in the order the board's View panel draws them. */
const ORDER = ['sheet', 'diagrams', 'grid', 'lyrics'] as const satisfies readonly MusicView[]

/**
 * The ways to read the music as picture cards, two a row (the board's View panel: Chordify's "Pick
 * your view", Flat's layout templates): the one shown ringed in ink, never filled, so Play keeps the
 * one accent; a view the music cannot show greyed, its `reasons` entry saying what it needs.
 */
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
  return (
    <div role="radiogroup" aria-label={t('views.label')} className="grid grid-cols-2 gap-3">
      {ORDER.map((view) => {
        const on = view === value
        const reason = reasons[view]
        return (
          <button
            key={view}
            type="button"
            role="radio"
            aria-checked={on}
            aria-disabled={reason === undefined ? undefined : true}
            title={reason}
            onClick={() => {
              if (reason === undefined) onChange(view)
            }}
            className={cn(
              'flex min-h-24 cursor-pointer flex-col gap-1.5 rounded-control bg-card px-2.5 pt-2.5 pb-2 text-left text-[0.9375rem]/5',
              on
                ? 'font-semibold shadow-[inset_0_0_0_2px_var(--color-foreground)]'
                : 'font-medium shadow-[inset_0_0_0_1px_var(--color-border)]',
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
          </button>
        )
      })}
    </div>
  )
}
