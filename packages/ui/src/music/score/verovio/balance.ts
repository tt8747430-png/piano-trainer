const TARGETS = [0.8, 0.7, 0.6] as const
const FIRST_TARGET = 0.8

interface DrawnSystem {
  readonly bars: readonly number[]
  readonly rights: readonly number[]
}

function drawnSystems(svgs: readonly string[]): DrawnSystem[] {
  return svgs.flatMap((svg) =>
    svg
      .split('class="system"')
      .slice(1)
      .map((system) => {
        const bars: number[] = []
        const rights: number[] = []
        for (const part of system.split('<g id="m-').slice(1)) {
          const index = /^(\d+)" class="measure/.exec(part)
          const right = /<g(?! id="mb-)[^>]*class="barLine"[^>]*>\s*<path d="M(\d+(?:\.\d+)?)/.exec(
            part,
          )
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

export function balancedStarts(
  svgs: readonly string[],
  available: number,
): readonly number[] | null {
  const systems = drawnSystems(svgs)
  const widths = systems.map(({ rights }) =>
    rights.map((right, at) => right - (at === 0 ? 0 : (rights[at - 1] ?? 0))),
  )
  const counts = balancedSystems(widths, available)
  if (!counts) return null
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

const JUSTIFY_FROM = 0.6
const FULL = 1

export const justifiable = (fill: number): boolean => fill >= JUSTIFY_FROM && fill < FULL

export function lowestStaffLine(svg: string): number {
  const lows = [...svg.matchAll(/<path d="M\d+(?:\.\d+)? (\d+(?:\.\d+)?) L\d+(?:\.\d+)? \1"/g)].map(
    (line) => Number(line[1]),
  )
  return lows.length > 0 ? Math.max(...lows) : 0
}

export function pageFills(svgs: readonly string[], height: number): number[] {
  return svgs.map((svg) => (height > 0 ? lowestStaffLine(svg) / height : 0))
}
