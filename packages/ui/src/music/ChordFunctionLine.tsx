import { printedSymbol } from '@piano/music'
import { DecorativeText } from '../DecorativeText'
import { cn } from '../lib/cn'
import { PAINT } from '../paint'
import type { FunctionChord } from './ChordFunctionTiles'
import { ROLE_PAINT } from './role-paint'

export function ChordFunctionLine({
  label,
  chords,
}: {
  label: string
  chords: readonly Pick<FunctionChord, 'numeral' | 'chord' | 'role'>[]
}) {
  return (
    <span role="img" aria-label={label} className="flex flex-wrap gap-1">
      {chords.map(({ numeral, chord, role }, at) => (
        <DecorativeText
          key={at}
          text={printedSymbol(numeral ?? chord ?? '')}
          className={cn(
            'grid h-7 min-w-8 place-items-center rounded-control px-2 text-sm font-semibold text-ink',
            PAINT[ROLE_PAINT[role.role]].full,
          )}
        />
      ))}
    </span>
  )
}
