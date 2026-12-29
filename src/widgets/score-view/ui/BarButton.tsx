import { MusicSign } from '@piano/ui/music'
import type { CSSProperties } from 'react'
import { BAR_HOOK, cn } from '@piano/ui/lib'
import { NO_REPEATS, type BarRepeats } from '../model/bar-road'
import { chordTiles } from '../model/chord-tiles'
import { BEAT_HOOK, BEAT_NOW_HOOK } from '../model/dom-hooks'
import { beatColumns } from './beat-columns'
import { CellChords } from './CellChords'
import { RepeatSign } from './RepeatSign'
import { useBarWords } from './use-bar-words'

const NO_NOTES: readonly string[] = []

const beatTapped = (target: EventTarget): number => {
  const cell = target instanceof Element ? target.closest(BEAT_HOOK.any) : null
  return Number(BEAT_HOOK.read(cell) ?? 0)
}

export function BarButton({
  bar,
  number,
  symbols,
  cells,
  notes = NO_NOTES,
  repeats = NO_REPEATS,
  rest = false,
  sounding,
  looped,
  onTap,
  style,
}: {
  bar: number
  number: number | null
  symbols: readonly string[]
  cells: readonly (readonly string[])[]
  notes?: readonly string[]
  repeats?: BarRepeats
  rest?: boolean
  sounding: number | null
  looped: boolean
  onTap: (beat: number) => void
  style?: CSSProperties
}) {
  const barWords = useBarWords()
  return (
    <button
      type="button"
      aria-label={barWords(number, symbols, notes, repeats)}
      aria-current={sounding === null ? undefined : 'step'}
      tabIndex={-1}
      {...BAR_HOOK.on(bar)}
      onClick={(event) => onTap(beatTapped(event.target))}
      className={cn(
        'relative grid min-w-0 auto-rows-min gap-x-1 text-left focus-visible:-outline-offset-3',
        repeats.opens
          ? 'ps-4.5'
          : 'ps-1.5 before:absolute before:inset-y-0 before:start-0 before:w-0.5 before:rounded-full before:bg-foreground',
        repeats.closes ? 'pe-4.5' : 'pe-1',
      )}
      style={{ ...style, gridTemplateColumns: beatColumns(cells) }}
    >
      {repeats.opens ? <RepeatSign side="start" /> : null}
      {repeats.closes ? <RepeatSign side="end" /> : null}
      {chordTiles(cells).map(({ from, beats, chords }) => {
        const sounds = sounding !== null && sounding >= from && sounding < from + beats
        return (
          <span
            key={from}
            aria-hidden
            data-looped={looped ? '' : undefined}
            className={cn(
              'relative grid h-13 grid-cols-subgrid gap-x-0 rounded-control reacts lg:h-17',
              sounds
                ? 'bg-play text-ink'
                : looped
                  ? 'bg-loop/20'
                  : chords.length > 0
                    ? 'bg-muted'
                    : 'bg-muted/50',
            )}
            style={{ gridColumn: `${from + 1} / span ${beats}` }}
          >
            {Array.from({ length: beats }, (_, at) => (
              <span
                key={at}
                {...BEAT_HOOK.on(from + at)}
                {...BEAT_NOW_HOOK.when(sounding === from + at)}
                className="flex h-full min-w-0 items-end ps-[min(--spacing(2),40%)] pb-2 sm:ps-[min(--spacing(3),40%)]"
              >
                <span
                  className={cn(
                    'h-1 max-w-full rounded-full bg-current',
                    sounding === from + at ? 'w-3' : 'w-1 opacity-30',
                  )}
                />
              </span>
            ))}
            <span className="@container pointer-events-none absolute inset-x-0 top-0 bottom-3 flex items-center ps-2 sm:ps-3">
              {rest && from === 0 ? (
                <span className="-ms-2 size-6">
                  <MusicSign sign="restQuarter" em={24} cell={24} />
                </span>
              ) : (
                <CellChords symbols={chords} face="grid" />
              )}
            </span>
          </span>
        )
      })}
      {notes.length > 0 ? (
        <span
          aria-hidden
          className="col-span-full truncate px-1.5 pt-1 text-xs text-muted-foreground"
        >
          {notes.join(' · ')}
        </span>
      ) : null}
    </button>
  )
}
