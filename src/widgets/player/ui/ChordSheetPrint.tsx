import { useMemo, type ReactNode } from 'react'
import { catalogPatterns, defaultPattern, requirePattern, type Style } from '@/entities/pattern'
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
import { writtenPiano } from '../model/engine'
import type { ChordShow } from '../model/view'

export interface ChordSheetToPrint {
  readonly view: 'grid' | 'sheet'
  readonly title: string
  readonly performance: Performance
  readonly tempo: number
  readonly headings: readonly string[]
  readonly chartName?: (chord: PerformedChord) => string
  readonly onDone: () => void
}

export function ChordSheetPrint({
  sheet,
  show,
  style,
  block,
  songPrint,
  ...printed
}: Pick<ChordSheetToPrint, 'title' | 'tempo' | 'headings' | 'onDone'> & {
  sheet: ChordSheet
  show: ChordShow
  style: Style
  block: boolean
  songPrint: (printed: ChordSheetToPrint) => ReactNode
}) {
  const { names } = useSettings(selectChordPlayer)
  const piano = useMemo(
    () => (show === 'sheet' ? writtenPiano(sheet, style, block) : null),
    [show, sheet, style, block],
  )
  const chart = useMemo(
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
  if (piano && piano.notes.length > 0)
    return songPrint({ ...printed, view: 'sheet', performance: piano })
  return songPrint({
    ...printed,
    view: 'grid',
    performance: chart,
    ...(chartName ? { chartName } : {}),
  })
}
