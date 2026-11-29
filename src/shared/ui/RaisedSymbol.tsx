import { printedSymbol, symbolParts } from '@/shared/lib/music'

import { LeadSymbol } from './LeadSymbol'

/**
 * A chord's symbol as printed (`C♯m⁷♭⁵`, `G/B`): the root, the quality, its numbers and alterations
 * raised (never under 12px), the bass after its slash; in the text's own ink and size. A numeral or a
 * Nashville number (a chart written as such) is set as `LeadSymbol` sets it: V⁷, 5⁷.
 */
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
