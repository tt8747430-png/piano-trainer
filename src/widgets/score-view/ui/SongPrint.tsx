import { useKeyName } from '@piano/ui/lib'
import { hasCredits, SheetCredits, SheetTitle } from '@piano/ui/music'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import type { SheetHeader } from '@/entities/piece'
import type { MusicView } from '@/entities/settings'
import { usePieceInversions } from '@/features/preferences'
import { chordSummary } from '@/features/playback'
import type { PerformedChord, Performance } from '@piano/music/arrangement'
import type { NotationLayout } from '@piano/music/notation'
import { ChordChart } from './ChordChart'
import { PrintedDiagrams } from './PrintedDiagrams'
import { PrintedLyrics } from './PrintedLyrics'
import { PrintedScore } from './PrintedScore'
import type { SheetViewChoice } from './SheetMusic'

const PRINTED_ROW = 16

export interface PrintedSheet {
  readonly view: Omit<SheetViewChoice, 'layout'>
  readonly piano: boolean
  readonly staffNames: readonly (string | undefined)[]
  readonly laidOut: NotationLayout | undefined
  readonly fingers: boolean
  readonly names: boolean
  readonly positions: boolean
}

export function SongPrint({
  view,
  title,
  credits,
  performance,
  headings,
  tempo,
  sheet,
  chartName,
  onDone,
}: {
  view: MusicView
  title: string
  credits?: SheetHeader | undefined
  performance: Performance
  headings: readonly string[]
  tempo: number
  sheet?: PrintedSheet
  chartName?: (chord: PerformedChord) => string
  onDone: () => void
}) {
  const { t } = useTranslation('music')
  const keyName = useKeyName()
  const chosen = usePieceInversions()?.chosen
  const chords = useMemo(() => chordSummary(performance, chosen), [performance, chosen])
  const charted = useMemo(
    () =>
      chartName
        ? {
            ...performance,
            chords: performance.chords.map((chord) => ({ ...chord, symbol: chartName(chord) })),
          }
        : performance,
    [performance, chartName],
  )
  const asked = useRef(false)
  const ready = useCallback(() => {
    if (asked.current) return
    asked.current = true
    window.print()
  }, [])
  const done = useEffectEvent(onDone)
  useEffect(() => {
    const finished = () => done()
    window.addEventListener('afterprint', finished)
    return () => window.removeEventListener('afterprint', finished)
  }, [])
  useEffect(() => {
    if (view !== 'sheet') ready()
  }, [view, ready])
  return createPortal(
    <div data-slot="song-print" className="hidden text-foreground print:block">
      {view === 'sheet' && sheet ? (
        <PrintedScore
          performance={performance}
          title={title}
          credits={credits}
          headings={headings}
          {...sheet}
          onReady={ready}
        />
      ) : (
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <SheetTitle title={title} place="page" />
            <p className="text-center text-muted-foreground tabular-nums">
              {[keyName(performance.key), performance.meter, t('bpm', { tempo })].join(' · ')}
            </p>
            {credits && hasCredits(credits) ? <SheetCredits credits={credits} /> : null}
          </div>
          {view === 'lyrics' ? (
            <PrintedLyrics performance={performance} headings={headings} />
          ) : (
            <ChordChart
              tap="print"
              rowBeats={PRINTED_ROW}
              performance={charted}
              headings={headings}
              playing={null}
            />
          )}
        </section>
      )}
      <PrintedDiagrams chords={chords} />
    </div>,
    document.body,
  )
}
