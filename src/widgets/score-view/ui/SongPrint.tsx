import { SLOT_HOOK, useKeyName } from '@piano/ui/lib'
import { useCallback, useEffect, useEffectEvent, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { fullLayout, type LayoutFormat, type SheetHeader } from '@/entities/piece'
import type { MusicView } from '@/entities/settings'
import { usePieceInversions } from '@/features/preferences'
import { chordSummary } from '@/features/playback'
import type { PerformedChord, Performance } from '@piano/music/arrangement'
import type { NotationLayout } from '@piano/music/notation'
import { printedDiagrams } from '../model/printed-chords'
import { ChordChart } from './ChordChart'
import { PrintedDiagrams } from './PrintedDiagrams'
import { PrintedLyrics } from './PrintedLyrics'
import { ScoreHead } from './ScoreHead'
import { PrintedScore, type PrintedMovements } from './PrintedScore'
import type { SheetViewChoice } from './PlayableScore'

const PRINTED_BARS = 4

export interface PrintedSheet {
  readonly view: Omit<SheetViewChoice, 'layout'>
  readonly piano: boolean
  readonly staffNames: readonly (string | undefined)[]
  readonly layout: LayoutFormat | undefined
  readonly laidOut: NotationLayout | undefined
  readonly movements?: PrintedMovements | undefined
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
  diagrams = true,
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
  diagrams?: boolean
  onDone: () => void
}) {
  const { t } = useTranslation('music')
  const keyName = useKeyName()
  const chosen = usePieceInversions()?.chosen
  const engraved = view === 'sheet' && sheet !== undefined
  const movements = engraved ? sheet.movements?.list : undefined
  const laidOut = sheet?.laidOut
  const hidden = sheet?.view.hidden
  const chords = useMemo(() => {
    if (!diagrams) return []
    const played = movements?.map((each) => each.performance) ?? [performance]
    const used = played.flatMap((each) =>
      engraved ? printedDiagrams(each, chosen, laidOut, hidden) : chordSummary(each, chosen),
    )
    return [
      ...new Map(used.toReversed().map((chord) => [chord.symbol, chord])).values(),
    ].toReversed()
  }, [diagrams, engraved, movements, performance, laidOut, hidden, chosen])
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
  const laysOutDiagrams =
    view === 'sheet' && sheet && fullLayout(sheet.layout).chordDiagrams !== 'none'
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
    <div {...SLOT_HOOK.on('song-print')} className="hidden text-foreground print:block">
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
          <div className="flex flex-col gap-2">
            <ScoreHead title={title} credits={credits} place="page" />
            <p className="text-center text-muted-foreground tabular-nums">
              {[keyName(performance.key), performance.meter, t('bpm', { tempo })].join(' · ')}
            </p>
          </div>
          {view === 'lyrics' ? (
            <PrintedLyrics performance={performance} headings={headings} />
          ) : (
            <ChordChart rowBars={PRINTED_BARS} performance={charted} headings={headings} />
          )}
        </section>
      )}
      {laysOutDiagrams ? null : <PrintedDiagrams chords={chords} />}
    </div>,
    document.body,
  )
}
