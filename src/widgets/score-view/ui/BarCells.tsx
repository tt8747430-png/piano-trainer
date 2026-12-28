import { cn } from '@piano/ui/lib'
import { CellChords, type ChordFace } from './CellChords'
import { BEAT_HOOK } from '../model/dom-hooks'

function roomAfter(cells: readonly (readonly string[])[], beat: number): number {
  const next = cells.findIndex((chords, at) => at > beat && chords.length > 0)
  return (next < 0 ? cells.length : next) - beat
}

function heldBy(cells: readonly (readonly string[])[], beat: number): number {
  for (let at = beat; at >= 0; at--) if ((cells[at]?.length ?? 0) > 0) return at
  return beat
}

export function BarCells({
  number,
  cells,
  notes,
  sounding = null,
  playing = false,
  looped = false,
  face,
}: {
  number: number | null
  cells: readonly (readonly string[])[]
  notes: readonly string[]
  sounding?: number | null
  playing?: boolean
  looped?: boolean
  face: ChordFace
}) {
  const held = sounding === null ? null : heldBy(cells, sounding)
  return (
    <>
      {cells.map((_, beat) => (
        <span
          key={beat}
          aria-hidden
          {...BEAT_HOOK.on(beat)}
          data-sounding={sounding === beat ? '' : undefined}
          data-looped={looped ? '' : undefined}
          style={{ gridColumn: beat + 1 }}
          className={cn(
            'relative row-start-1',
            face === 'grid'
              ? 'h-11 first:border-l-3 first:border-foreground sm:h-[66px]'
              : 'h-12 border-l border-border first:border-l-0 sm:h-14 landscape-phone:h-11',
            looped
              ? 'bg-loop/20'
              : playing && held === null
                ? 'bg-play/25'
                : 'group-hover/bar:bg-muted',
          )}
        >
          {sounding === beat ? (
            <span className="absolute inset-x-1 bottom-1 z-10 h-1.5 rounded-full bg-play" />
          ) : null}
          {beat === 0 && face === 'chart' ? (
            <span className="absolute top-1 left-1 text-xs leading-none tabular-nums opacity-60">
              {number}
            </span>
          ) : null}
        </span>
      ))}
      {held === null ? null : (
        <span
          aria-hidden
          data-held=""
          className={cn(
            'pointer-events-none row-start-1 m-1 rounded-control bg-play/35',
            face === 'grid' && held === 0 && 'ms-[7px]',
          )}
          style={{ gridColumn: `${held + 1} / span ${roomAfter(cells, held)}` }}
        />
      )}
      {cells.map((chords, beat) =>
        chords.length === 0 ? null : (
          <span
            key={`chords-${beat}`}
            aria-hidden
            data-beat-chords={beat}
            className={cn(
              '@container pointer-events-none relative z-10 row-start-1 flex min-w-0',
              face === 'grid'
                ? cn('items-center ps-2 sm:ps-3.5', beat === 0 && 'ms-[3px]')
                : 'items-end px-1 pb-1.5',
            )}
            style={{ gridColumn: `${beat + 1} / span ${roomAfter(cells, beat)}` }}
          >
            <CellChords symbols={chords} face={face} />
          </span>
        ),
      )}
      {notes.length > 0 ? (
        <span
          aria-hidden
          className="col-span-full truncate px-1.5 pb-1 text-xs text-muted-foreground"
        >
          {notes.join(' · ')}
        </span>
      ) : null}
    </>
  )
}
