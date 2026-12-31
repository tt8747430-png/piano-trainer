import { ChordSymbol } from '@piano/ui/music'
import { cn } from '@piano/ui/lib'
import { printedSymbol } from '@piano/music'
import { LEAST, lineWidths } from './beat-columns'

export type ChordFace = 'grid' | 'chart'
const FACE: Record<ChordFace, string> = {
  grid: 'ps-(--inset) font-medium [--inset:clamp(0.25rem,12cqi,0.75rem)] [--chord-most:1.1875rem] sm:[--chord-most:1.75rem]',
  chart: 'font-score font-bold [--inset:0rem] [--chord-most:1.375rem]',
}

const RAISED = 0.6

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
  const widths = printed.map(lineWidths)
  const line = Math.max(...widths.map((each) => each.line))
  const raised = Math.max(...widths.map((each) => each.raised))
  const room = '100cqi - var(--inset) - 0.125rem'
  const fit = `(${room}) / ${(line + raised * RAISED).toFixed(3)}, (${room} - ${(raised * LEAST).toFixed(3)}rem) / ${line.toFixed(3)}`
  const most = symbols.length > 1 ? 'var(--chord-most) / 1.5' : 'var(--chord-most)'
  return (
    <span
      data-chords=""
      className={cn(
        'flex min-w-0 flex-wrap items-baseline gap-x-1',
        symbols.length > 1 ? 'leading-tight' : 'leading-tight',
        FACE[face],
        className,
      )}
      style={{ fontSize: `clamp(${LEAST}rem, min(${fit}), ${most})` }}
    >
      {printed.map((symbol, i) => (
        <ChordSymbol key={i} symbol={symbol} breaks="bass" />
      ))}
    </span>
  )
}
