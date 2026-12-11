import { printedSymbol, symbolParts } from '@/shared/lib/music'

import { LeadSymbol } from './LeadSymbol'

export function RaisedSymbol({ symbol }: { symbol: string }) {
  const { root, letters, raised, bass } = symbolParts(printedSymbol(symbol))
  if (!root) return <LeadSymbol text={symbol} />
  return (
    <>
      {root}
      {letters}
      {raised ? <sup className="ms-px text-[max(12px,0.6em)]">{raised}</sup> : null}
      {bass}
    </>
  )
}
