import type { CSSProperties } from 'react'
import { cn } from '@piano/ui/lib'
import type { BarRepeats } from '../model/bar-road'
import { chordTiles } from '../model/chord-tiles'
import { tileColumns } from './beat-columns'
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
      style={{ ...style, gridTemplateColumns: tileColumns(cells) }}
    >
      {repeats.opens ? <RepeatSign side="start" /> : null}
      {repeats.closes ? <RepeatSign side="end" /> : null}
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
          className="@container relative flex h-14 min-w-0 items-end px-1 pb-1.5"
        >
          <span className="absolute inset-0 flex">
            {Array.from({ length: beats }, (_, at) => (
              <span key={at} className={cn('flex-1', from + at > 0 && 'border-l border-border')} />
            ))}
          </span>
          <CellChords symbols={chords} face="chart" className="relative" />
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
