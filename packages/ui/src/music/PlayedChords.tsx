import { cn } from '../lib/cn'
import { Button } from '../Button'
import { ChordSymbol } from './ChordSymbol'

export interface PlayedChord {
  readonly symbol: string
  readonly caption?: string | undefined
}

export function PlayedChords({
  label,
  chords = [],
  sounding = null,
  onChord,
  next,
}: {
  label: string
  chords?: readonly PlayedChord[]
  sounding?: number | null
  onChord?: (place: number) => void
  next?: { readonly held: string | null; readonly prompt: string } | undefined
}) {
  return (
    <ul aria-label={label} className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-2">
      {chords.map(({ symbol, caption }, place) => (
        <li key={place} className="flex">
          <Button
            tone="outline"
            className="h-16 flex-1 flex-col gap-0 px-1"
            pressed={place === sounding}
            label={caption ? `${symbol}, ${caption}` : symbol}
            onClick={() => onChord?.(place)}
          >
            <span className="max-w-full truncate text-xl/tight font-semibold">
              <ChordSymbol symbol={symbol} />
            </span>
            {caption ? (
              <span className="text-xs font-normal text-muted-foreground">{caption}</span>
            ) : null}
          </Button>
        </li>
      ))}
      {next ? (
        <li
          data-slot="next-chord"
          className={cn(
            'flex h-16 items-center justify-center rounded-control border px-1 text-center',
            next.held
              ? 'chosen-look text-xl/tight font-semibold'
              : 'col-span-2 border-dashed border-input text-sm text-balance text-muted-foreground',
          )}
        >
          {next.held ? <ChordSymbol symbol={next.held} /> : next.prompt}
        </li>
      ) : null}
    </ul>
  )
}
