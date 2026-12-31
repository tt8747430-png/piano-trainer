import { printedParts, type ChordLook } from '@piano/music'
import { useScoreLook } from './score-look'

export function RowSymbol({ symbol, look }: { symbol: string; look?: ChordLook | undefined }) {
  const { root, letters, raised, bass } = printedParts(symbol, useScoreLook().chordPrint)
  const bracketed = look === 'bracketed'
  return (
    <>
      {bracketed ? '(' : null}
      {root}
      {letters}
      {raised ? <sup className="text-[0.7em]">{raised}</sup> : null}
      {bass}
      {bracketed ? ')' : null}
    </>
  )
}
