import { ChordSymbol, KeyDiagram } from '@piano/ui/music'
import { useId } from 'react'
import { cn } from '@piano/ui/lib'
import { printedSymbol, type PlacedScaleChord } from '@piano/music'
import { chordSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'

const idOf = (placed: PlacedScaleChord) =>
  `${placed.chord.degree} ${placed.symbol} ${placed.tones.map((tone) => tone.midi).join('-')}`

export function ScaleChordGrid({ chords }: { chords: readonly PlacedScaleChord[] }) {
  const place = useId()
  const playback = usePlayback<string>()
  const columns = chords.reduce<PlacedScaleChord[][]>((all, placed) => {
    const last = all.at(-1)
    if (last?.[0]?.chord.degree === placed.chord.degree) last.push(placed)
    else all.push([placed])
    return all
  }, [])
  if (chords.length === 0) return null
  return (
    <div
      data-scroll-restoration-id={place}
      className="-mx-gutter -my-1 flex gap-2 overflow-x-auto px-gutter py-1.5 scrollbar-none sm:mx-0 sm:my-0 sm:grid sm:grid-cols-7 sm:overflow-visible sm:p-0"
    >
      {columns.map((column) => (
        <div key={column.map(idOf).join('|')} className="flex shrink-0 flex-col gap-2">
          {column.map((placed) => {
            const id = idOf(placed)
            const playing = playback.playing === id
            const symbol = printedSymbol(placed.symbol)
            const keys = placed.tones.map((tone) => tone.midi)
            return (
              <button
                key={id}
                type="button"
                aria-pressed={playing}
                onClick={() => playback.toggle(id, () => chordSounds(keys, { arpeggio: false }))}
                className={cn(
                  'card relative flex flex-col items-center gap-2 p-3 transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted/50',
                  playing && 'ring-2 ring-primary',
                )}
              >
                <KeyDiagram keys={keys} marks="filled" sounding={playing} className="sm:w-full" />
                <span aria-hidden className="flex flex-col items-center">
                  <span className="text-base font-bold">
                    <ChordSymbol symbol={symbol} />
                  </span>
                  <span className="-mt-0.5 text-footnote text-muted-foreground">
                    {placed.numeral}
                  </span>
                </span>
                <span className="sr-only">{`${symbol} ${placed.numeral}`}</span>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
