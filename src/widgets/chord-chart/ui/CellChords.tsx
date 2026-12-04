import { chordLabelWidth, cn } from '@/shared/lib'
import { printedSymbol } from '@/shared/lib/music'
import { RaisedSymbol } from '@/shared/ui'

const LATER = 0.8
const INSET = 0.25
const LEAST = 0.75

function namesWidth(printed: readonly string[]): number {
  return printed.reduce(
    (sum, symbol, i) => sum + chordLabelWidth(symbol, i === 0 ? 1 : LATER) + (i > 0 ? 0.25 : 0),
    0,
  )
}

const CELL_INSET = 1.125

export function beatColumns(cells: readonly (readonly string[])[]): string {
  return cells
    .map((chords) =>
      chords.length === 0
        ? 'minmax(0, 1fr)'
        : `minmax(${(namesWidth(chords.map(printedSymbol)) * LEAST + CELL_INSET).toFixed(3)}rem, 1fr)`,
    )
    .join(' ')
}

export type ChordFace = 'grid' | 'chart'
const FACE: Record<ChordFace, { most: string; look: string }> = {
  grid: {
    most: 'var(--chord-most)',
    look: 'font-medium [--chord-most:1.1875rem] sm:[--chord-most:1.75rem]',
  },
  chart: { most: '1.375rem', look: 'font-display font-bold' },
}

export function CellChords({
  symbols,
  face,
  className,
}: {
  symbols: readonly string[]
  face: ChordFace
  className?: string
}) {
  if (symbols.length === 0) return null
  const printed = symbols.map(printedSymbol)
  const width = namesWidth(printed)
  return (
    <span
      data-chords=""
      className={cn(
        'flex items-baseline gap-1 leading-none whitespace-nowrap',
        FACE[face].look,
        className,
      )}
      style={{
        fontSize: `clamp(${LEAST}rem, calc((100cqi - ${INSET}rem) / ${width.toFixed(3)}), ${FACE[face].most})`,
      }}
    >
      {printed.map((symbol, i) => {
        return (
          <span key={i} style={i > 0 ? { fontSize: `${LATER}em` } : undefined}>
            <RaisedSymbol symbol={symbol} />
          </span>
        )
      })}
    </span>
  )
}
