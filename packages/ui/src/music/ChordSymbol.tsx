import { Fragment } from 'react'
import { symbolParts } from '@piano/music'
import { raisedParts } from './symbol-letters'

export function ChordSymbol({
  symbol,
  breaks = 'never',
}: {
  symbol: string
  breaks?: 'never' | 'bass' | 'parts'
}) {
  const { root, letters, raised, bass } = symbolParts(symbol)
  return (
    <span data-slot="chord-symbol" className={breaks === 'never' ? 'whitespace-nowrap' : undefined}>
      <span className={breaks === 'parts' ? '' : 'whitespace-nowrap'}>
        {root}
        <wbr />
        {letters}
        {raised ? (
          <sup className="-top-[0.42em] ms-px text-[max(12px,0.6em)]">
            {raisedParts(raised).map((part, index) => (
              <Fragment key={index}>
                {index > 0 ? <wbr /> : null}
                {part}
              </Fragment>
            ))}
          </sup>
        ) : null}
      </span>
      <wbr />
      <span className="whitespace-nowrap">{bass}</span>
    </span>
  )
}
