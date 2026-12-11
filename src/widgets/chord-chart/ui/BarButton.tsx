import { Square } from 'lucide-react'
import type { CSSProperties } from 'react'
import { useBarName } from '@/shared/i18n'
import { cn } from '@/shared/lib'
import { BAR, barWords } from '../model/bar-look'
import { BarCells } from './BarCells'
import { beatColumns } from './beat-columns'

export type BarTap = 'play' | 'go'

const beatTapped = (target: EventTarget): number => {
  const cell = target instanceof Element ? target.closest('[data-beat]') : null
  return Number(cell?.getAttribute('data-beat') ?? 0)
}

export function BarButton({
  tap,
  bar,
  number,
  symbols,
  cells,
  notes,
  marked,
  sounding,
  looped,
  onTap,
  style,
}: {
  tap: BarTap
  bar: number
  number: number | null
  symbols: readonly string[]
  cells: readonly (readonly string[])[]
  notes: readonly string[]
  marked: boolean
  sounding: number | null
  looped: boolean
  onTap: (beat: number) => void
  style?: CSSProperties
}) {
  const barName = useBarName()
  const playing = marked && tap === 'play'
  return (
    <button
      type="button"
      aria-label={barName(number, barWords(symbols, notes))}
      {...(tap === 'play'
        ? { 'aria-pressed': marked }
        : { 'aria-current': marked ? ('step' as const) : undefined, tabIndex: -1 })}
      data-bar={bar}
      onClick={(event) => onTap(beatTapped(event.target))}
      className={cn(
        tap === 'go' ? 'relative grid min-w-0 auto-rows-min gap-px' : BAR,
        'group/bar text-left transition-colors duration-quick hover:duration-0 ease-out focus-visible:-outline-offset-3',
      )}
      style={{ ...style, gridTemplateColumns: beatColumns(cells) }}
    >
      <BarCells
        number={number}
        cells={cells}
        notes={notes}
        sounding={sounding}
        playing={playing}
        looped={looped}
        face={tap === 'go' ? 'grid' : 'chart'}
      />
      {playing ? (
        <Square aria-hidden className="absolute top-1.5 right-1.5 size-3 fill-current" />
      ) : null}
    </button>
  )
}
