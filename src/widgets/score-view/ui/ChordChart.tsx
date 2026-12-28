import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { patternMethods } from '@/entities/pattern'
import { beatCells, writtenBarMarks } from '@/features/playback'
import { localText } from '@/shared/i18n'
import { cn, useLocale } from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import { printedBarNumber, opensOnPickup, shownBarNumber, type Tick } from '@piano/music'
import {
  chartBar,
  chartSections,
  gridColumns,
  gridRows,
  sectionAnchor,
  sectionBars,
} from '../model/chart-sections'
import { barRepeats, barRoad } from '../model/bar-road'
import { useRowRoom } from '../model/use-row-room'
import { BarButton } from './BarButton'
import { PrintedBar } from './PrintedBar'

const BEAT_MOST = 4
const NO_BARS: ReadonlySet<number> = new Set()
function Blank({
  from,
  beats,
  closes = false,
  grid = false,
}: {
  from: number
  beats: number
  closes?: boolean
  grid?: boolean
}) {
  return (
    <span
      aria-hidden
      data-blank=""
      className={cn(!grid && 'bg-muted/40', !grid && closes && 'border-l-2 border-l-foreground')}
      style={{ gridColumn: `${from + 1} / span ${beats}` }}
    />
  )
}

function RowEnd({ filled, final }: { filled: number; final: boolean }) {
  return (
    <span
      aria-hidden
      data-row-end={final ? 'final' : 'bar'}
      className={cn(
        'pointer-events-none absolute inset-y-0 border-foreground',
        final ? 'w-2 border-l-2 border-r-4' : 'border-l-2',
      )}
      style={{ insetInlineStart: `${filled * 100}%` }}
    />
  )
}

export function ChordChart({
  performance,
  headings,
  playing = null,
  beat = null,
  looped = NO_BARS,
  onBar,
  rowBeats,
  rowBars,
  className,
}: {
  performance: Performance
  headings: readonly string[]
  playing?: number | null
  beat?: number | null
  looped?: ReadonlySet<number>
  rowBeats?: number
  rowBars?: number
  className?: string
  onBar?: (bar: number, at: Tick) => void
}) {
  const { t } = useTranslation('piece')
  const locale = useLocale()
  const grid = onBar !== undefined
  const pickup = opensOnPickup(performance.bars, performance.meter)
  const marks = useMemo(() => writtenBarMarks(performance), [performance])
  const screenRoom = useRowRoom()
  const room = rowBeats ?? screenRoom
  const sections = useMemo(() => {
    const counted = beatCells(performance)
    const cells = new Map(counted.map((bar) => [bar.written, bar]))
    const meterOf = (played: number) => performance.bars[played]?.meter ?? performance.meter
    const whole = new Map<string, number>()
    for (const bar of counted) {
      const meter = meterOf(bar.played)
      whole.set(meter, Math.max(whole.get(meter) ?? 0, bar.cells.length))
    }
    return chartSections(performance).map((lines, section) => ({
      heading: headings[section],
      bars: sectionBars(lines),
      shown: lines.flat().flatMap((written, index) => {
        const bar = chartBar(performance, written)
        const each = cells.get(written)
        if (!bar || !each) return []
        const methods = bar.methods.flatMap((code) => {
          const method = patternMethods().get(code)
          return method ? [localText(method.label, locale)] : []
        })
        const beats = each.cells.length
        const pickup = index === 0 && bar.short
        return [
          {
            written,
            symbols: bar.symbols,
            repeats: barRepeats(marks[written] ?? {}),
            notes: [
              ...barRoad(marks[written] ?? {}),
              ...methods,
              ...(bar.signature ? [bar.signature] : []),
            ],
            cells: each.cells.map(({ chords }) =>
              chords.flatMap((chord) => performance.chords[chord]?.symbol ?? []),
            ),
            slot: pickup ? Math.max(beats, whole.get(meterOf(each.played)) ?? beats) : beats,
            starts: each.cells.map(
              ({ from }) => (performance.bars[each.played]?.startTick ?? 0) + from,
            ),
          },
        ]
      }),
    }))
  }, [performance, marks, headings, locale])
  const columns = gridColumns(
    sections.flatMap(({ shown }) =>
      shown.map(({ cells, slot }) => ({ cells: cells.length, slot })),
    ),
    room,
    rowBars,
  )
  return (
    <div
      className={cn('flex flex-col', grid ? 'gap-2' : 'gap-6', className)}
      style={grid ? undefined : { maxWidth: `${columns * BEAT_MOST}rem` }}
    >
      {sections.map(({ heading, bars, shown }, section) => (
        <section
          key={section}
          id={sectionAnchor(section)}
          aria-labelledby={heading ? `${sectionAnchor(section)}-heading` : undefined}
          className="flex flex-col gap-2"
        >
          {heading && grid ? (
            <h2
              id={`${sectionAnchor(section)}-heading`}
              className={cn(
                'ms-[22px] mb-1 font-sans sm:ms-8 sm:mb-1.5 text-xs font-semibold text-muted-foreground ',
                section > 0 && 'mt-4',
              )}
            >
              {heading}
            </h2>
          ) : heading ? (
            <header className="flex items-baseline gap-2">
              <h2 id={`${sectionAnchor(section)}-heading`} className="text-xl">
                {heading}
              </h2>
              {bars ? (
                <span className="text-sm text-muted-foreground tabular-nums">
                  {bars.first === bars.last
                    ? t('barOne', { n: printedBarNumber(marks, bars.first, pickup) })
                    : t('barsFromTo', {
                        first: printedBarNumber(marks, bars.first, pickup),
                        last: printedBarNumber(marks, bars.last, pickup),
                      })}
                </span>
              ) : null}
            </header>
          ) : null}
          {gridRows(
            shown.map(({ cells, slot }) => ({ cells: cells.length, slot })),
            columns,
          ).map((row, index, rows) => {
            const last = row.at(-1)
            const end = last ? last.column + (shown[last.index]?.slot ?? 0) : 0
            const first = row[0] ? shown[row[0].index] : undefined
            const cellsRow = (
              <div
                key={index}
                className={cn(
                  'grid',
                  grid
                    ? 'relative min-w-0 flex-1'
                    : 'overflow-hidden rounded-control border-y border-y-border bg-card break-inside-avoid',
                  !grid && end === columns && 'border-r-2 border-r-foreground',
                )}
                style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
              >
                {row.flatMap(({ index: at, column, lead }) => {
                  const bar = shown[at]
                  if (!bar) return []
                  const { written, symbols, notes, repeats, cells, starts } = bar
                  const place = { gridColumn: `${column + lead + 1} / span ${cells.length}` }
                  return [
                    lead > 0 ? (
                      <Blank key={`lead-${written}`} from={column} beats={lead} grid={grid} />
                    ) : null,
                    !grid ? (
                      <PrintedBar
                        key={written}
                        number={shownBarNumber(marks, written, pickup)}
                        symbols={symbols}
                        cells={cells}
                        notes={notes}
                        repeats={repeats}
                        style={place}
                      />
                    ) : (
                      <BarButton
                        key={written}
                        bar={written}
                        number={shownBarNumber(marks, written, pickup)}
                        symbols={symbols}
                        cells={cells}
                        notes={notes}
                        repeats={repeats}
                        sounding={playing === written ? beat : null}
                        looped={looped.has(written)}
                        onTap={(tapped) => onBar(written, starts[tapped] ?? starts[0] ?? 0)}
                        style={place}
                      />
                    ),
                  ]
                })}
                {end < columns ? (
                  <Blank from={end} beats={columns - end} closes grid={grid} />
                ) : null}
                {grid ? (
                  <RowEnd
                    filled={end / columns}
                    final={
                      section === sections.length - 1 &&
                      index === rows.length - 1 &&
                      last !== undefined &&
                      shown[last.index]?.repeats.closes !== true
                    }
                  />
                ) : null}
              </div>
            )
            return grid ? (
              <div key={index} className="flex gap-2 break-inside-avoid">
                <span
                  aria-hidden
                  className="w-5 shrink-0 pt-[5px] text-right text-xs text-muted-foreground tabular-nums sm:w-6.5"
                >
                  {first ? shownBarNumber(marks, first.written, pickup) : null}
                </span>
                {cellsRow}
              </div>
            ) : (
              cellsRow
            )
          })}
        </section>
      ))}
    </div>
  )
}
