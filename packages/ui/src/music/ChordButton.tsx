import { Fragment } from 'react'
import { cn } from '../lib/cn'
import { printedSymbol } from '@piano/music'
import { PlayToggle } from '../PlayToggle'

export function ChordButton({
  symbol,
  numeral,
  detail,
  playing,
  holds = false,
  onClick,
}: {
  symbol: string
  numeral?: string | undefined
  detail?: string | undefined
  playing: boolean
  holds?: boolean
  onClick: () => void
}) {
  return (
    <PlayToggle
      playing={playing}
      data-holds={holds ? '' : undefined}
      className="h-auto min-h-16 min-w-0 flex-col gap-0 px-1 py-2 whitespace-normal data-holds:ring-3 data-holds:ring-ring data-holds:ring-inset"
      onClick={onClick}
    >
      <span
        className={cn(
          'max-w-full leading-tight font-semibold whitespace-normal wrap-anywhere',
          symbol.length > 7 ? 'text-base' : symbol.length > 5 ? 'text-lg' : 'text-xl',
        )}
      >
        {printedSymbol(symbol)
          .split(/(?=\()/)
          .map((part, at) => (
            <Fragment key={at}>
              {at > 0 ? <wbr /> : null}
              {part}
            </Fragment>
          ))}
      </span>
      {numeral ? (
        <span className="max-w-full text-sm text-balance text-muted-foreground in-aria-pressed:text-current">
          {printedSymbol(numeral)}
        </span>
      ) : null}
      {detail ? (
        <span
          data-detail=""
          className="max-w-full text-xs text-balance text-muted-foreground in-aria-pressed:text-current"
        >
          {detail}
        </span>
      ) : null}
    </PlayToggle>
  )
}
