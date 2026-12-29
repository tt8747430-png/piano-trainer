import type { CSSProperties } from 'react'
import { cn } from '@piano/ui/lib'
import type { BarRepeats } from '../model/bar-road'
import { chordTiles } from '../model/chord-tiles'
import { beatColumns } from './beat-columns'
import { CellChords } from './CellChords'
import { RepeatSign } from './RepeatSign'
import { useBarWords } from './use-bar-words'

export function PrintedBar({
  number,
  symbols,
  cells,
  notes,
  repeats,
  style,
}: {
  number: number | null
  symbols: readonly string[]
  cells: readonly (readonly string[])[]
  notes: readonly string[]
  repeats: BarRepeats
  style?: CSSProperties
}) {
  const barWords = useBarWords()
  return (
    <div
      role="group"
      aria-label={barWords(number, symbols, notes, repeats)}
      className={cn(
        'relative grid min-w-0 auto-rows-min border-y border-l-2 border-y-border border-l-foreground',
        repeats.opens && 'ps-4.5',
        repeats.closes && 'pe-4.5',
      )}
      style={{ ...style, gridTemplateColumns: beatColumns(cells) }}
    >
      {repeats.opens ? <RepeatSign side="start" /> : null}
      {repeats.closes ? <RepeatSign side="end" /> : null}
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
        className={cn(
          'absolute top-1 text-xs leading-none tabular-nums opacity-60',
          repeats.opens ? 'left-5.5' : 'left-1',
        )}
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
