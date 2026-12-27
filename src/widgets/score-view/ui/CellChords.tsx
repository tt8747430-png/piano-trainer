import { cn } from '@piano/ui/lib'
import { printedSymbol } from '@/shared/lib/music'
import { RaisedSymbol } from '@/shared/ui'
import { INSET, LATER, LEAST, namesWidth } from './beat-columns'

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
