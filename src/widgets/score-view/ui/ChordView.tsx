import type { SheetHeader } from '@/entities/piece'
import { useMemo } from 'react'
import type { MusicView, TextSize } from '@/entities/settings'
import { beatGroupFrom, playedBeatCells, useBeat, type BarRange } from '@/features/playback'
import type { Performance } from '@/shared/lib/arrangement'
import type { Tick } from '@/shared/lib/music'
import { beatSpan } from '../model/beat-span'
import { chordNear } from '../model/chords-from'
import { ChordDiagrams } from './ChordDiagrams'
import { ChordsOverLyrics } from './ChordsOverLyrics'
import { GridView } from './GridView'

export function ChordView({
  view,
  title,
  credits,
  performance,
  headings,
  beatGroup,
  clock,
  playing,
  onJump,
  loop,
  onLoopChange,
  words,
  diagramsStrip,
  lyricsStrip,
  pinned,
  textSize,
}: {
  view: Exclude<MusicView, 'sheet'>
  title: string
  credits?: SheetHeader | undefined
  performance: Performance
  headings: readonly string[]
  beatGroup: number
  clock: (() => Tick | null) | null
  playing: boolean
  onJump: (beatGroup: number) => void
  loop: BarRange | null
  onLoopChange: (loop: BarRange) => void
  words: boolean
  diagramsStrip: boolean
  lyricsStrip: boolean
  pinned: boolean
  textSize: TextSize
}) {
  const beat = useBeat(performance, beatGroup, clock)
  const bars = useMemo(() => playedBeatCells(performance), [performance])
  const span = beatSpan(performance, bars, beat)
  const go = (at: Tick) => {
    const group = beatGroupFrom(performance, at)
    if (group !== null) onJump(group)
  }
  const goToChord = (symbol: string) => {
    const chord = chordNear(performance, symbol, span.played.from)
    const at = chord === null ? undefined : performance.chords[chord]?.startTick
    if (at !== undefined) go(at)
  }
  return (
    <div className="h-full [--gutter:--spacing(4)] px-gutter-safe sm:[--gutter:--spacing(6)]">
      {view === 'grid' ? (
        <GridView
          title={title}
          credits={credits}
          performance={performance}
          headings={headings}
          beat={beat}
          loop={loop}
          playing={playing}
          onBeat={go}
          onLoop={onLoopChange}
        />
      ) : view === 'lyrics' ? (
        <ChordsOverLyrics
          title={title}
          credits={credits}
          performance={performance}
          headings={headings}
          bars={bars}
          beat={beat}
          written={span.written}
          loop={loop}
          strip={lyricsStrip}
          pinned={pinned}
          textSize={textSize}
          playing={playing}
          onGo={go}
          onLoop={onLoopChange}
          onSymbol={goToChord}
        />
      ) : (
        <ChordDiagrams
          title={title}
          credits={credits}
          performance={performance}
          bars={bars}
          beat={beat}
          span={span}
          loop={loop}
          words={words}
          strip={diagramsStrip}
          onGo={go}
          onLoop={onLoopChange}
        />
      )}
    </div>
  )
}
