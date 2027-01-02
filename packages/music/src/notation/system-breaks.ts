const ALONE = 0.05

export const BARS_PER_SYSTEM = { min: 1, max: 12, standard: 4 } as const
export type BarsPerSystem = 'fit' | 'breaks' | number

export interface SystemRoom {
  readonly room: number
  readonly most?: number | undefined
  readonly perSystem?: BarsPerSystem | undefined
}

interface SystemRun {
  readonly leads?: readonly number[]
  readonly pickup?: boolean
  readonly last?: boolean
}

function setSystems(bars: number, perSystem: BarsPerSystem, { pickup, last }: SystemRun) {
  if (perSystem === 'fit' || (perSystem === 'breaks' && last)) return undefined
  if (perSystem === 'breaks') return [bars]
  const sizes: number[] = []
  for (let at = 0; at < bars;) {
    const size = Math.min(bars - at, perSystem + (at === 0 && pickup ? 1 : 0))
    sizes.push(size)
    at += size
  }
  return sizes
}

export function breakSystems(
  widths: readonly number[],
  { room, most = Infinity, perSystem = 'fit' }: SystemRoom,
  run: SystemRun = {},
): number[] {
  const n = widths.length
  if (n === 0) return []
  const set = setSystems(n, perSystem, run)
  if (set) return set
  if (!Number.isFinite(room) && n <= most) return [n]
  const before = [0]
  for (const width of widths) before.push((before.at(-1) ?? 0) + width)
  const sum = (from: number, to: number) => (before[to] ?? 0) - (before[from] ?? 0)
  const fits = (from: number, to: number) =>
    to - from === 1 || (to - from <= most && sum(from, to) + (run.leads?.[from] ?? 0) <= room)
  let count = 0
  for (let at = 0; at < n; count++) {
    let to = at + 1
    while (to < n && fits(at, to + 1)) to++
    at = to
  }
  const alone = ALONE * (sum(0, n) / count) ** 2
  const best = Array.from({ length: count + 1 }, (_, j) =>
    Array.from({ length: n + 1 }, (_, i) => (j === 0 && i === 0 ? 0 : Infinity)),
  )
  const cut = Array.from({ length: count + 1 }, () => new Array<number>(n + 1).fill(0))
  for (let j = 1; j <= count; j++) {
    const row = best[j]
    const last = best[j - 1]
    const cuts = cut[j]
    if (!row || !last || !cuts) continue
    for (let i = 1; i <= n; i++) {
      for (let from = i - 1; from >= j - 1; from--) {
        if (!fits(from, i)) break
        const uneven = (last[from] ?? Infinity) + sum(from, i) ** 2 + (i - from === 1 ? alone : 0)
        if (uneven < (row[i] ?? Infinity)) {
          row[i] = uneven
          cuts[i] = from
        }
      }
    }
  }
  const sizes: number[] = []
  for (let j = count, i = n; j > 0; j--) {
    const from = cut[j]?.[i] ?? 0
    sizes.unshift(i - from)
    i = from
  }
  return sizes
}
