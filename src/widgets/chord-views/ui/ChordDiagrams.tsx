import type { ScoreHeader } from '@/entities/piece'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarRange, CellBar, PlayedBeat } from '@/features/practice'
import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'
import { lyricLines, type Span } from '../model/lyric-lines'
import { sungPlace } from '../model/sung-place'
import { BeatStrip } from './BeatStrip'
import { ChordRow } from './ChordRow'
import { SungLines } from './SungLines'
import { ViewTitle } from './ViewTitle'

/**
 * Diagrams (ADR 0108, Chordify's; loop round 61, the Player's Diagrams board), every chord on the
 * same keys, each in the inversion its piece chose. Animated: under the title and its credits, the
 * row of every change (`ChordRow`), the one sounding at its start and the next beside it, sliding
 * to each change and swiped a chord at a time; under it, with the View's Beat strip on, the beat
 * strip following the beat; under that, with its Lyrics line on, the line sung (`SungLines`). They
 * stand together in the middle of the room above the transport (`diagrams-view`); on a phone on
 * its side, the strip and the words beside the chords. A diagram or a beat tapped takes the cursor
 * there (`onGo`).
 */
export function ChordDiagrams({
  title,
  credits,
  performance,
  bars,
  beat,
  span,
  loop,
  words,
  strip,
  onGo,
  onLoop,
}: {
  title: string
  credits?: ScoreHeader | undefined
  performance: Performance
  /** Every bar as played, in beats. */
  bars: readonly CellBar[]
  beat: PlayedBeat
  /** The beat sounding, as played and as its bar is written. */
  span: { readonly played: Span; readonly written: Span }
  loop: BarRange | null
  /** The View's Lyrics: the line sung under the strip. */
  words: boolean
  /** The beat strip under the chords (the View panel's Beat strip). */
  strip: boolean
  onGo: (at: Tick) => void
  /** The loop dragged by a strip's grip to other bars. */
  onLoop: (loop: BarRange) => void
}) {
  const { t } = useTranslation('player')
  const lines = useMemo(() => lyricLines(performance), [performance])
  const place = words
    ? sungPlace(performance, lines, { bar: beat.bar, played: span.played }, loop)
    : null
  const sung = place ? <SungLines place={place} written={span.written} /> : null
  return (
    <section
      aria-label={t('views.diagrams')}
      className="diagrams-view -mx-gutter h-full overflow-hidden px-gutter pb-(--float-room) landscape-phone:mx-0 landscape-phone:px-0"
    >
      <ViewTitle title={title} credits={credits} />
      <ChordRow performance={performance} at={span.played.from} onGo={onGo} />
      {strip ? (
        <div data-area="strip" className="-mx-gutter landscape-phone:mx-0">
          <BeatStrip
            performance={performance}
            bars={bars}
            beat={beat}
            loop={loop}
            onBeat={onGo}
            onLoop={onLoop}
          />
        </div>
      ) : null}
      {sung}
    </section>
  )
}
