import { breakSystems, type Measure, type SystemRoom } from '@piano/music/notation'
import { JUSTIFY_FROM } from '../../../lib/sheet-views'

const TARGETS = [0.8, 0.7, 0.6] as const
const FIRST_TARGET = 0.8

interface DrawnSystem {
  readonly bars: readonly number[]
  readonly rights: readonly number[]
}

export function drawnSystems(svgs: readonly string[]): DrawnSystem[] {
  return svgs.flatMap((svg) =>
    svg
      .split('class="system"')
      .slice(1)
      .map((system) => {
        const bars: number[] = []
        const rights: number[] = []
        for (const part of system.split('<g id="m-').slice(1)) {
          const index = /^(\d+)" class="measure/.exec(part)
          const right = /class="staff[ "][^>]*>\s*<path d="M\S+ \S+ L(\d+(?:\.\d+)?)/.exec(part)
          if (!index?.[1] || !right?.[1]) continue
          bars.push(Number(index[1]))
          rights.push(Number(right[1]))
        }
        return { bars, rights }
      })
      .filter((system) => system.bars.length > 0),
  )
}

const SEARCH_STEPS = 32

function filled(widths: readonly number[], room: number): number[] {
  const counts: number[] = []
  let sum = room + 1
  for (const width of widths) {
    if (sum + width > room) {
      counts.push(1)
      sum = width
    } else {
      counts[counts.length - 1] = (counts.at(-1) ?? 0) + 1
      sum += width
    }
  }
  return counts
}

function evenly(widths: readonly number[], lines: number, available: number): number[] | null {
  let low = Math.max(...widths)
  let high = available
  if (low > high || filled(widths, high).length > lines) return null
  for (let step = 0; step < SEARCH_STEPS; step++) {
    const middle = (low + high) / 2
    if (filled(widths, middle).length > lines) low = middle
    else high = middle
  }
  const counts = filled(widths, high)
  return counts.length === lines ? counts : null
}

function balancedSystems(
  widths: readonly (readonly number[])[],
  available: number,
): readonly number[] | null {
  if (widths.length < 2 || available <= 0) return null
  const total = (line: readonly number[]) => line.reduce((sum, width) => sum + width, 0)
  if (total(widths.at(-1) ?? []) / available >= FIRST_TARGET) return null
  for (const target of TARGETS)
    for (let lines = 2; lines <= widths.length; lines++) {
      const kept = widths.slice(0, -lines)
      const bars = widths.slice(-lines).flat()
      const counts = evenly(bars, lines, available)
      if (!counts) continue
      const last = bars.slice(-(counts.at(-1) ?? 0))
      if (total(last) / available >= target) return [...kept.map((line) => line.length), ...counts]
    }
  return null
}

const barWidths = ({ rights }: DrawnSystem) =>
  rights.map((right, at) => right - (at === 0 ? 0 : (rights[at - 1] ?? 0)))

interface BarWidth {
  readonly bar: number
  readonly width: number
  readonly lead?: number
}

export const drawnWidths = (svgs: readonly string[]): BarWidth[] =>
  drawnSystems(svgs).flatMap((system) => {
    const widths = barWidths(system)
    return system.bars.map((bar, at) => ({ bar, width: widths[at] ?? 0 }))
  })

export function setStarts(
  bars: readonly BarWidth[],
  breaks: readonly number[],
  room: SystemRoom,
  { pickup, last }: { readonly pickup: boolean; readonly last: boolean },
): readonly number[] {
  const edges = [...breaks, Infinity]
  return edges
    .flatMap((to, at) => {
      const from = edges[at - 1] ?? -Infinity
      const run = bars.filter(({ bar }) => bar >= from && bar < to)
      const sizes = breakSystems(
        run.map(({ width }) => width),
        room,
        {
          pickup: pickup && at === 0,
          last: last && at === breaks.length,
          leads: run.map(({ lead = 0 }) => lead),
        },
      )
      let first = 0
      return sizes.flatMap((size) => {
        const start = run[first]?.bar
        first += size
        return start ?? []
      })
    })
    .slice(1)
}

export function balancedStarts(svgs: readonly string[], available: number): readonly number[] {
  const systems = drawnSystems(svgs)
  const widths = systems.map(barWidths)
  const counts = balancedSystems(widths, available) ?? systems.map(({ bars }) => bars.length)
  const bars = systems.flatMap((system) => system.bars)
  const starts: number[] = []
  let at = 0
  for (const count of counts) {
    const first = bars[at]
    if (first !== undefined && at > 0) starts.push(first)
    at += count
  }
  return starts
}

const FULL = 1

export const justifiable = (fill: number): boolean => fill >= JUSTIFY_FROM && fill < FULL

const staffLines = (svg: string): number[] =>
  [...svg.matchAll(/<path d="M\d+(?:\.\d+)? (\d+(?:\.\d+)?) L\d+(?:\.\d+)? \1"/g)].map((line) =>
    Number(line[1]),
  )

export const MOVED_BY = 'data-moved-by'

export function lowestStaffLine(svg: string): number {
  const lows = svg.split(/(?=<g [^>]*class="system")/).flatMap((part) => {
    const moved = Number(/^<g [^>]*data-moved-by="(-?\d+(?:\.\d+)?)"/.exec(part)?.[1] ?? 0)
    return staffLines(part).map((line) => line + moved)
  })
  return lows.length > 0 ? Math.max(...lows) : 0
}

export function systemMoves(
  firstBars: readonly number[],
  measures: readonly Pick<Measure, 'systemRoom'>[],
  space: number,
): number[] {
  let moved = 0
  return firstBars.map((bar) => {
    moved += (measures[bar]?.systemRoom ?? 0) * space
    return moved
  })
}

export function firstBarOver(
  svg: string,
  measures: readonly Pick<Measure, 'systemRoom'>[],
  { space, height }: { readonly space: number; readonly height: number },
): number | undefined {
  const drawn = drawnSystems([svg])
  const firsts = drawn.flatMap(({ bars }) => bars[0] ?? [])
  const moves = systemMoves(firsts, measures, space)
  const lows = svg
    .split('class="system"')
    .slice(1)
    .map((system) => Math.max(0, ...staffLines(system)))
  const over = lows.findIndex((low, at) => at > 0 && low + (moves[at] ?? 0) > height)
  return over > 0 && (moves[over] ?? 0) > 0 ? firsts[over] : undefined
}

export function pageFills(svgs: readonly string[], height: number): number[] {
  return svgs.map((svg) => (height > 0 ? lowestStaffLine(svg) / height : 0))
}
