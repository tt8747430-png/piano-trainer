import { AudioWaveform } from 'lucide-react'
import { cn } from '../lib/cn'
import { PAINT, type Paint } from '../paint'
import { ChordText } from './ChordText'

export function OpeningCover({
  bars,
  paint,
  tile = false,
  cell = false,
  className,
}: {
  bars: readonly (readonly string[])[] | null
  paint: Paint
  tile?: boolean
  cell?: boolean
  className?: string
}) {
  const face = PAINT[paint]
  const first = bars?.[0]?.[0]
  return (
    <span
      aria-hidden
      className={cn(
        'grid place-items-center overflow-hidden',
        tile ? 'aspect-square' : 'aspect-[16/9] px-4',
        face.fill,
        face.ink,
        className,
      )}
    >
      {!bars || !first ? (
        <AudioWaveform className={tile ? 'size-6' : 'size-8'} />
      ) : tile ? (
        <ChordText
          symbol={first}
          className={cn(
            '[&_*]:text-current',
            cell ? 'font-display text-footnote font-bold' : 'text-xl font-semibold',
          )}
        />
      ) : (
        <span className="flex max-w-full items-center gap-3 font-display text-2xl font-semibold">
          {bars.map((bar, index) => (
            <span key={index} className="flex items-center gap-3">
              {index > 0 ? <span className="h-7 w-px bg-current opacity-30" /> : null}
              <span className="flex gap-2">
                {bar.map((symbol, at) => (
                  <ChordText key={at} symbol={symbol} className="[&_*]:text-current" />
                ))}
              </span>
            </span>
          ))}
        </span>
      )}
    </span>
  )
}
