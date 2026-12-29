import type { ReactNode } from 'react'
import { cn } from '@piano/ui/lib'
import type { LyricLine, SungWords } from '../model/lyric-lines'

const EMPTY_PLACE = String.fromCharCode(0xa0)

type Segment = LyricLine['segments'][number]

const joinedWords = (segments: readonly Segment[]): readonly (readonly number[])[] =>
  segments.reduce<number[][]>((words, _, at) => {
    const word = words.at(-1)
    if (word && segments[at - 1]?.verses.some((verse) => verse.goesOn)) word.push(at)
    else words.push([at])
    return words
  }, [])

function Words({ words, next }: { words: SungWords | undefined; next: SungWords | undefined }) {
  return (
    <span data-song-text className="flex whitespace-pre-wrap">
      <span>{words?.text || EMPTY_PLACE}</span>
      {words?.goesOn ? (
        next?.text ? (
          <span aria-hidden className="@container grow text-center">
            <span className="hidden @min-[0.5em]:inline">-</span>
          </span>
        ) : (
          <span aria-hidden>-</span>
        )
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
      {line.sung
        ? joinedWords(line.segments).map((word) => (
            <span
              key={word[0]}
              className="flex max-w-full min-w-0 flex-wrap items-end gap-y-[0.5em]"
            >
              {word.map((segment) => (
                <span key={segment} className="flex max-w-full min-w-0 flex-col">
                  <span className={cn('flex items-end pr-[0.5em]', slot)}>
                    {shown(line.segments[segment]?.chord ?? null, segment)}
                  </span>
                  {verses.map((verse) => (
                    <span
                      key={verse}
                      className={cn(verse > 0 && 'font-normal text-muted-foreground')}
                    >
                      <Words
                        words={line.segments[segment]?.verses[verse]}
                        next={line.segments[segment + 1]?.verses[verse]}
                      />
                    </span>
                  ))}
                </span>
              ))}
            </span>
          ))
        : line.segments.map(({ chord: at }, segment) => (
            <span key={segment}>{shown(at, segment)}</span>
          ))}
      {end}
    </div>
  )
}
