import { RaisedSymbol } from '@piano/ui/music'
import { Fragment, useMemo } from 'react'
import type { Performance } from '@piano/music/arrangement'
import { lyricLines, shownLines } from '../model/lyric-lines'
import { LineSegments } from './LineSegments'

export function PrintedLyrics({
  performance,
  headings,
}: {
  performance: Performance
  headings: readonly string[]
}) {
  const shown = useMemo(() => shownLines(lyricLines(performance)), [performance])
  return (
    <div data-song-text className="flex flex-col gap-3 text-lg">
      {shown.map(({ line, index, starts }) => {
        const heading = headings[line.section]
        return (
          <Fragment key={index}>
            {starts && heading ? (
              <h2 className="pt-3 text-sm tracking-caps text-muted-foreground uppercase break-after-avoid">
                {heading}
              </h2>
            ) : null}
            <LineSegments
              line={line}
              className="break-inside-avoid"
              chord={(chord) => (
                <span className="font-display leading-tight font-semibold whitespace-nowrap">
                  <RaisedSymbol symbol={performance.chords[chord]?.symbol ?? ''} />
                </span>
              )}
            />
          </Fragment>
        )
      })}
    </div>
  )
}
