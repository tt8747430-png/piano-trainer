import { symbolParts } from '@piano/music'
import { cn } from '../lib/cn'

export function ChordSymbol({ symbol, className }: { symbol: string; className?: string }) {
  const { root, letters, raised, bass } = symbolParts(symbol)
  return (
    <span data-slot="chord-symbol" className={cn('whitespace-nowrap', className)}>
      {root}
      {letters}
      {raised ? <sup className="-top-[0.42em] ms-px text-[max(12px,0.6em)]">{raised}</sup> : null}
      {bass}
    </span>
  )
}
