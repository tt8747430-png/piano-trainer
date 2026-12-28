import { useMemo, type ReactNode } from 'react'
import { catalogPatterns, defaultPattern, requirePattern } from '@/entities/pattern'
import { selectChordPlayer, useSettings } from '@/entities/settings'
import {
  arrange,
  sheetToChart,
  writtenOrder,
  type ChordSheet,
  type PerformedChord,
  type Performance,
} from '@piano/music/arrangement'
import { boxName } from '../model/box-name'

export interface ChordSheetPrint {
  readonly title: string
  readonly performance: Performance
  readonly tempo: number
  readonly headings: readonly string[]
  readonly chartName?: (chord: PerformedChord) => string
  readonly onDone: () => void
}

export function PrintedChart({
  sheet,
  songPrint,
  ...printed
}: Pick<ChordSheetPrint, 'title' | 'tempo' | 'headings' | 'onDone'> & {
  sheet: ChordSheet
  songPrint: (printed: ChordSheetPrint) => ReactNode
}) {
  const { names } = useSettings(selectChordPlayer)
  const performance = useMemo(
    () =>
      arrange(sheetToChart(sheet, writtenOrder(sheet)), {
        tonic: sheet.key.tonic,
        pattern: requirePattern(catalogPatterns, defaultPattern('chords')).pattern,
      }),
    [sheet],
  )
  const chartName = useMemo(
    () =>
      names === 'chords' ? undefined : (chord: PerformedChord) => boxName(chord, sheet.key, names),
    [names, sheet.key],
  )
  return songPrint({ ...printed, performance, ...(chartName ? { chartName } : {}) })
}
