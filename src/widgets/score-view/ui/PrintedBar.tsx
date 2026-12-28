import type { CSSProperties } from 'react'
import { useBarName } from '@/shared/i18n'
import { cn } from '@piano/ui/lib'
import { barWords } from '../model/bar-words'
import { chordTiles } from '../model/chord-tiles'
import { beatColumns } from './beat-columns'
import { CellChords } from './CellChords'

export function PrintedBar({
  number,
  symbols,
  cells,
  notes,
  style,
}: {
  number: number | null
  symbols: readonly string[]
  cells: readonly (readonly string[])[]
  notes: readonly string[]
  style?: CSSProperties
}) {
  const barName = useBarName()
  return (
    <div
      role="group"
      aria-label={barName(number, barWords(symbols, notes))}
      className="relative grid min-w-0 auto-rows-min border-l-2 border-foreground"
      style={{ ...style, gridTemplateColumns: beatColumns(cells) }}
    >
      {cells.map((_, beat) => (
        <span
          key={beat}
          aria-hidden
          className={cn('row-start-1 h-14', beat > 0 && 'border-l border-border')}
          style={{ gridColumn: beat + 1 }}
        />
      ))}
      <span
        aria-hidden
        className="absolute top-1 left-1 text-xs leading-none tabular-nums opacity-60"
      >
        {number}
      </span>
      {chordTiles(cells).map(({ from, beats, chords }) => (
        <span
          key={from}
          aria-hidden
          className="@container relative row-start-1 flex min-w-0 items-end px-1 pb-1.5"
          style={{ gridColumn: `${from + 1} / span ${beats}` }}
        >
          <CellChords symbols={chords} face="chart" />
        </span>
      ))}
      {notes.length > 0 ? (
        <span
          aria-hidden
          className="col-span-full truncate px-1.5 pb-1 text-xs text-muted-foreground"
        >
          {notes.join(' · ')}
        </span>
      ) : null}
    </div>
  )
}
