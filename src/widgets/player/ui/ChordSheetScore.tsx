import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import type { Style } from '@/entities/pattern'
import { writtenOrder, type ChordSheet } from '@/shared/lib/arrangement'
import { beatsToTicks, TICKS_PER_BEAT, type Tick } from '@/shared/lib/music'
import { Button } from '@/shared/ui/primitives/button'
import { SheetMusic, type SheetViewChoice } from '@/widgets/sheet-music'
import { writtenPiano, type BoxPlace } from '../model/engine'

type WrittenBars = ReturnType<typeof writtenOrder>

const LINES: SheetViewChoice = {
  layout: 'lines',
  chordNames: true,
  lyrics: false,
  hidden: [],
}

const NO_LOOP = () => undefined

function writtenTick(bars: WrittenBars, lit: BoxPlace, beat: number): Tick | null {
  for (const bar of bars) {
    if (bar.section !== lit.section) continue
    const chord = bar.chords.find((each) => each.index === lit.index)
    if (chord) return bar.startTick + beatsToTicks(chord.from + Math.min(beat, chord.beats - 1))
  }
  return null
}

function boxAt(bars: WrittenBars, tick: Tick): BoxPlace | null {
  const bar = bars.findLast((each) => each.startTick <= tick)
  if (!bar) return null
  const into = (tick - bar.startTick) / TICKS_PER_BEAT
  const chord = bar.chords.findLast((each) => each.from <= into) ?? bar.chords[0]
  return chord ? { section: bar.section, index: chord.index } : null
}

export function ChordSheetScore({
  sheet,
  style,
  styleName,
  block,
  headings,
  playing,
  lit,
  beat,
  onPlayFrom,
  onChords,
}: {
  sheet: ChordSheet
  style: Style
  styleName: string
  block: boolean
  headings: readonly string[]
  playing: boolean
  lit: BoxPlace | null
  beat: number | null
  onPlayFrom(place: BoxPlace): void
  onChords(): void
}) {
  const { t } = useTranslation('practice')
  const bars = useMemo(() => writtenOrder(sheet), [sheet])
  const performance = useMemo(() => writtenPiano(sheet, style, block), [sheet, style, block])
  const current = useMemo(() => {
    if (!performance || !lit) return 0
    const tick = writtenTick(bars, lit, beat ?? 0)
    if (tick === null) return 0
    return Math.max(
      0,
      performance.beatGroups.findLastIndex((group) => group.tick <= tick),
    )
  }, [performance, bars, lit, beat])
  if (bars.length === 0)
    return (
      <div className="flex flex-col items-start gap-2">
        <p className="text-base text-muted-foreground">{t('chordPlayer.settings.scoreEmpty')}</p>
        <Button variant="link" className="px-0" onClick={onChords}>
          {t('chordPlayer.settings.scoreWrite')}
        </Button>
      </div>
    )
  if (!performance || performance.notes.length === 0)
    return (
      <p className="text-base text-muted-foreground">
        {t('chordPlayer.settings.noPiano', { style: styleName })}
      </p>
    )
  return (
    <section aria-label={t('chordPlayer.settings.shows.sheet')} className="flex flex-col gap-3">
      <p className="text-sm text-muted-foreground">
        {t('chordPlayer.settings.scorePart', { style: styleName })}
      </p>
      <SheetMusic
        view={LINES}
        title=""
        performance={performance}
        headings={headings}
        current={current}
        cursor={lit !== null}
        playing={playing}
        loop={null}
        fingers={false}
        names={false}
        positions={false}
        muted={undefined}
        onJump={(group) => {
          const tick = performance.beatGroups[group]?.tick
          const place = tick === undefined ? null : boxAt(bars, tick)
          if (place) onPlayFrom(place)
        }}
        onLoopChange={NO_LOOP}
      />
    </section>
  )
}
