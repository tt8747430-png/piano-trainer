import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'
import type { LyricLine, SungWords } from '../model/lyric-lines'

const EMPTY_PLACE = String.fromCharCode(0xa0)

function Words({ words }: { words: SungWords | undefined }) {
  return (
    <span data-song-text className="flex whitespace-pre-wrap">
      <span>{words?.text || EMPTY_PLACE}</span>
      {words?.goesOn ? (
        <span aria-hidden className="grow px-0.5 text-center">
          -
        </span>
      ) : (
        <span> </span>
      )}
    </span>
  )
}

export function LineSegments({
  line,
  chord,
  end,
  slot = 'h-[2.25em] pb-[0.375em]',
  className,
}: {
  line: LyricLine
  chord: (chord: number, segment: number) => ReactNode
  end?: ReactNode
  slot?: string
  className?: string
}) {
  const verses = (line.segments[0]?.verses ?? [])
    .map((_, verse) => verse)
    .filter((verse) => line.segments.some((segment) => segment.verses[verse]?.text))
  const shown = (at: number | null, segment: number) => (at === null ? null : chord(at, segment))
  return (
    <div
      className={cn(
        'relative flex flex-wrap',
        line.sung ? 'items-end gap-y-[0.5em]' : 'items-center gap-x-[0.75em] gap-y-[0.75em] py-1',
        className,
      )}
    >
      {line.segments.map(({ chord: at, verses: sung }, segment) =>
        line.sung ? (
          <span key={segment} className="flex max-w-full min-w-0 flex-col">
            <span className={cn('flex items-end pr-[0.5em]', slot)}>{shown(at, segment)}</span>
            {verses.map((verse) => (
              <span key={verse} className={cn(verse > 0 && 'font-normal text-muted-foreground')}>
                <Words words={sung[verse]} />
              </span>
            ))}
          </span>
        ) : (
          <span key={segment}>{shown(at, segment)}</span>
        ),
      )}
      {end}
    </div>
  )
}
