import type { SheetHeader } from '@/entities/piece'
import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { BarRange, CellBar, PlayedBeat, PlayedPlace } from '@/features/playback'
import { LANDSCAPE_PHONE, useMediaQuery } from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import { lyricLines, type Span } from '../model/lyric-lines'
import { sungPlace } from '../model/sung-place'
import { BeatStrip } from './BeatStrip'
import { ChordDiagramStrip } from './ChordDiagramStrip'
import { SungLines } from './SungLines'
import { ScoreHead } from './ScoreHead'
import { AREA_HOOK } from '@piano/ui'

export function ChordDiagrams({
  title,
  credits,
  performance,
  bars,
  beat,
  played,
  span,
  loop,
  words,
  strip,
  onGo,
  onLoop,
}: {
  title: string
  credits?: SheetHeader | undefined
  performance: Performance
  bars: readonly CellBar[]
  beat: PlayedBeat
  played: PlayedPlace
  span: { readonly played: Span; readonly written: Span }
  loop: BarRange | null
  words: boolean
  strip: boolean
  onGo: (at: Tick) => void
  onLoop: (loop: BarRange) => void
}) {
  const { t } = useTranslation('player')
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const lines = useMemo(() => lyricLines(performance), [performance])
  const place = words ? sungPlace(performance, lines, played, span.written, loop) : null
  const sung = place ? <SungLines place={place} written={span.written} /> : null
  return (
    <section
      aria-label={t('views.diagrams')}
      className="diagrams-view -mx-gutter h-full overflow-x-hidden overflow-y-auto px-gutter pb-(--float-room) landscape-phone:mx-0 landscape-phone:px-0"
    >
      <ScoreHead place="lines" title={title} credits={onSide ? undefined : credits} />
      <ChordDiagramStrip performance={performance} at={span.played.from} onGo={onGo} />
      {strip ? (
        <div {...AREA_HOOK.on('strip')} className="-mx-gutter landscape-phone:[--gutter:0px]">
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
