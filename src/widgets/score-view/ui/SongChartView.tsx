import type { SheetHeader } from '@/entities/piece'
import { useMemo } from 'react'
import type { MusicView, ScoreViewSettings } from '@/entities/settings'
import {
  beatGroupFrom,
  playedBeatCells,
  useBeat,
  type BarRange,
  type PlayedPlace,
} from '@/features/playback'
import type { Performance } from '@piano/music/arrangement'
import type { Tick } from '@piano/music'
import { beatSpan } from '../model/beat-span'
import { chordNear } from '../model/chord-near'
import { ChordDiagrams } from './ChordDiagrams'
import { ChordsOverLyrics } from './ChordsOverLyrics'
import { sectionRange } from '../model/section-loop'
import { GridView } from './GridView'
import { SectionLoopButton } from './SectionLoopButton'

export function SongChartView({
  view,
  title,
  credits,
  performance,
  headings,
  beatGroup,
  clock,
  played,
  playing,
  onJump,
  loop,
  onLoopChange,
  onSectionLoop,
  look,
}: {
  view: Exclude<MusicView, 'sheet'>
  title: string
  credits?: SheetHeader | undefined
  performance: Performance
  headings: readonly string[]
  beatGroup: number
  clock: (() => Tick | null) | null
  played?: PlayedPlace
  playing: boolean
  onJump: (beatGroup: number) => void
  loop: BarRange | null
  onLoopChange: (loop: BarRange) => void
  onSectionLoop?: (loop: BarRange | null) => void
  look: Pick<ScoreViewSettings, 'lyrics' | 'diagramsStrip' | 'lyricsStrip' | 'pinned' | 'textSize'>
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
  const sectionName = onSectionLoop
    ? (section: number) => (
        <SectionLoopButton
          name={headings[section] ?? ''}
          range={sectionRange(
            performance.bars,
            headings,
            performance.bars.findIndex((bar) => bar.section === section),
          )}
          loop={loop}
          onLoop={onSectionLoop}
        />
      )
    : undefined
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
          sectionName={sectionName}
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
          strip={look.lyricsStrip}
          pinned={look.pinned}
          textSize={look.textSize}
          playing={playing}
          onGo={go}
          onLoop={onLoopChange}
          sectionName={sectionName}
          onSymbol={goToChord}
        />
      ) : (
        <ChordDiagrams
          title={title}
          credits={credits}
          performance={performance}
          bars={bars}
          beat={beat}
          played={played ?? { performance, bar: beat.bar }}
          span={span}
          loop={loop}
          words={look.lyrics}
          strip={look.diagramsStrip}
          onGo={go}
          onLoop={onLoopChange}
        />
      )}
    </div>
  )
}
