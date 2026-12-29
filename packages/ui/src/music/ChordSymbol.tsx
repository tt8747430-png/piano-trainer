import { Fragment } from 'react'
import { symbolParts } from '@piano/music'
import { cn } from '../lib/cn'

const RAISED_PARTS = /(?=sus|add|[♯♭]|\()/u

export function ChordSymbol({ symbol, className }: { symbol: string; className?: string }) {
  const { root, letters, raised, bass } = symbolParts(symbol)
  return (
    <span data-slot="chord-symbol" className={cn('whitespace-nowrap', className)}>
      {root}
      <wbr />
      {letters}
      {raised ? (
        <sup className="-top-[0.42em] ms-px text-[max(12px,0.6em)]">
          {raised.split(RAISED_PARTS).map((part, index) => (
            <Fragment key={index}>
              {index > 0 ? <wbr /> : null}
              {part}
            </Fragment>
          ))}
        </sup>
      ) : null}
      <wbr />
      {bass}
    </span>
  )
}
