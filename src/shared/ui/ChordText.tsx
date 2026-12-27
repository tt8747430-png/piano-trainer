import { cn } from '@piano/ui/lib'
import { symbolParts } from '@/shared/lib/music'

export function ChordText({ symbol, className }: { symbol: string; className?: string }) {
  const { root, letters, raised, bass } = symbolParts(symbol)
  return (
    <span className={cn('whitespace-nowrap', className)}>
      <span className="text-muted-foreground">{root}</span>
      <span className="font-semibold text-foreground">
        {letters}
        {raised ? <sup className="text-[0.7em]">{raised}</sup> : null}
      </span>
      {bass ? <span className="text-muted-foreground">{bass}</span> : null}
    </span>
  )
}
