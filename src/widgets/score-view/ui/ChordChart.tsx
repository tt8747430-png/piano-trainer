import { useEffect, useMemo, useRef, type ReactNode } from 'react'
import { patternMethods } from '@/entities/pattern'
import { useBarRangeText } from '@/entities/piece'
import { beatCells, writtenBarMarks } from '@/features/playback'
import { localText } from '@/shared/i18n'
import { cn, useElementSize, useLocale } from '@piano/ui/lib'
import type { Performance } from '@piano/music/arrangement'
import { startsSilent } from '../model/strip-names'
import { opensOnPickup, shownBarNumber, type Tick } from '@piano/music'
import {
  chartBar,
  chartSections,
  gridColumns,
  gridRows,
  sectionAnchor,
  sectionBars,
  type PlacedBar,
} from '../model/chart-sections'
import { barRepeats, barRoad } from '../model/bar-road'
import { useRowRoom } from '../model/use-row-room'
import { barLeast } from './beat-columns'
import { BarButton } from './BarButton'
import { PrintedBar } from './PrintedBar'

const BEAT_MOST = 4
const NO_BARS: ReadonlySet<number> = new Set()

const NUMBERS = 2.25

const remPx = () => Number.parseFloat(getComputedStyle(document.documentElement).fontSize)

function rowColumns(
  row: readonly PlacedBar[],
  columns: number,
  bars: readonly { readonly cells: readonly unknown[] }[],
  least: readonly number[],
): string {
  const sizes = Array.from({ length: columns }, () => 0)
  for (const { index, column, lead } of row) {
    const beats = bars[index]?.cells.length ?? 0
    sizes.fill((least[index] ?? 0) / beats, column + lead, column + lead + beats)
  }
  return sizes.map((size) => `minmax(${size.toFixed(3)}rem, 1fr)`).join(' ')
}

function RowEnd({ after, final }: { after: number; final: boolean }) {
  return (
    <span
      aria-hidden
      data-row-end={final ? 'final' : 'bar'}
      className={cn(
        'pointer-events-none absolute inset-y-0 start-0 border-foreground',
        final ? 'w-2 border-l-2 border-r-4' : 'border-l-2',
      )}
      style={{ gridColumn: `${after + 1} / auto` }}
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
  sectionName,
  rowBeats,
  rowBars,
  rowChoices,
  onRowsFit,
  className,
}: {
  performance: Performance
  headings: readonly string[]
  playing?: number | null
  beat?: number | null
  looped?: ReadonlySet<number>
  rowBeats?: number
  rowBars?: number
  rowChoices?: readonly number[]
  onRowsFit?: (fits: readonly number[]) => void
  className?: string
  onBar?: (bar: number, at: Tick) => void
  sectionName?: ((section: number) => ReactNode) | undefined
}) {
  const barsText = useBarRangeText()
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
            silent: startsSilent(performance, each.played),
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
  const frame = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(frame)
  const least = sections.map(({ shown }) =>
    shown.map(({ cells, repeats }) => barLeast(cells, repeats)),
  )
  const slots = sections.map(({ shown }) =>
    shown.map(({ cells, slot }) => ({ cells: cells.length, slot })),
  )
  const rowsIn = (columns: number) => slots.map((bars) => gridRows(bars, columns))
  const wide = width === 0 ? Infinity : width / remPx() - (grid ? NUMBERS : 0)
  const layout = (perRow: number | undefined) =>
    gridColumns(slots.flat(), {
      room,
      perRow,
      fits: (tried) =>
        rowsIn(tried).every((rows, section) =>
          rows.every(
            (row) =>
              row.reduce((sum, { index }) => sum + (least[section]?.[index] ?? 0), 0) <= wide,
          ),
        ),
    })
  const { columns } = layout(rowBars)
  const fitting = rowChoices?.filter((each) => layout(each).count === each)
  useEffect(() => {
    if (fitting && width > 0) onRowsFit?.(fitting)
  })
  return (
    <div
      ref={frame}
      className={cn('flex flex-col', grid ? 'gap-2' : 'gap-6 pe-2', className)}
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
                'ms-5.5 mb-1 font-sans sm:ms-8 sm:mb-1.5 text-xs font-semibold text-muted-foreground ',
                section > 0 && 'mt-4',
              )}
            >
              {sectionName?.(section) ?? heading}
            </h2>
          ) : heading ? (
            <header className="flex items-baseline gap-2">
              <h2 id={`${sectionAnchor(section)}-heading`} className="section-title">
                {heading}
              </h2>
              {bars ? (
                <span className="text-sm text-muted-foreground tabular-nums">
                  {barsText(bars, pickup, marks)}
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
                className={cn('relative grid', grid ? 'min-w-0 flex-1' : 'break-inside-avoid')}
                style={{
                  gridTemplateColumns: rowColumns(row, columns, shown, least[section] ?? []),
                }}
              >
                {row.flatMap(({ index: at, column, lead }) => {
                  const bar = shown[at]
                  if (!bar) return []
                  const { written, silent, symbols, notes, repeats, cells, starts } = bar
                  const place = { gridColumn: `${column + lead + 1} / span ${cells.length}` }
                  return [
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
                        rest={silent && shown[at - 1]?.symbols.length !== 0}
                        sounding={playing === written ? beat : null}
                        looped={looped.has(written)}
                        onTap={(tapped) => onBar(written, starts[tapped] ?? starts[0] ?? 0)}
                        style={place}
                      />
                    ),
                  ]
                })}
                <RowEnd
                  after={end}
                  final={
                    section === sections.length - 1 &&
                    index === rows.length - 1 &&
                    last !== undefined &&
                    shown[last.index]?.repeats.closes !== true
                  }
                />
              </div>
            )
            return grid ? (
              <div key={index} className="flex gap-2 break-inside-avoid">
                <span
                  aria-hidden
                  className="w-5 shrink-0 pt-1.25 text-right text-xs text-muted-foreground tabular-nums sm:w-6.5"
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
