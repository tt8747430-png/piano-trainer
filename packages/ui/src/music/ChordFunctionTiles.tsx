import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { printedSymbol, type RoleOf } from '@piano/music'
import { PAINT } from '../paint'
import { ROLE_PAINT } from './role-paint'

export function ChordFunctionTiles({ label, children }: { label: string; children: ReactNode }) {
  return (
    <ol aria-label={label} className="grid grid-cols-4 gap-x-2 gap-y-3">
      {children}
    </ol>
  )
}

export function ChordFunctionTile({
  numeral,
  chord,
  role,
  sounding,
  label,
  move,
  onClick,
}: {
  numeral?: string | undefined
  chord: string
  role: RoleOf
  sounding: boolean
  label: string
  move: string | undefined
  onClick: () => void
}) {
  const look = PAINT[ROLE_PAINT[role.role]]
  return (
    <li className="flex min-w-0 flex-col items-center gap-2">
      <button
        type="button"
        aria-label={label}
        aria-pressed={sounding}
        onClick={onClick}
        className={cn(
          'flex h-24 w-full flex-col items-center justify-center gap-0.5 rounded-card px-1 text-foreground lg:h-30',
          look.fill,
          sounding && 'ring-2 ring-foreground ring-inset',
        )}
      >
        {numeral ? (
          <span className="max-w-full truncate text-name/[normal] lg:text-4xl/[normal]">
            {printedSymbol(numeral)}
          </span>
        ) : null}
        <span className="max-w-full truncate text-subhead/[normal] font-bold">
          {printedSymbol(chord)}
        </span>
      </button>
      <span className="min-h-3.5 max-w-full text-center text-xs text-balance leading-3.5 text-muted-foreground">
        {move}
      </span>
    </li>
  )
}

export function ChordFunctionLegend() {
  const { t } = useTranslation('music')
  return (
    <div className="flex flex-wrap items-center gap-y-1 text-footnote leading-natural text-muted-foreground">
      <span className="flex flex-wrap items-center gap-x-4">
        {(['home', 'away', 'tension'] as const).map((role) => (
          <span key={role} className="flex items-center gap-2">
            <span
              aria-hidden
              className={cn(
                'size-2.5 shrink-0 rounded-full ring-1 ring-border',
                PAINT[ROLE_PAINT[role]].mark,
              )}
            />
            {t(`harmony.role.${role}`)}
          </span>
        ))}
      </span>
    </div>
  )
}
