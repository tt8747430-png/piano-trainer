import type { BarRun } from '@piano/music'

export type BarsHeld = readonly (readonly number[])[]

const covers = ({ first, last }: BarRun, bar: number): boolean => bar >= first && bar <= last

export function runsHeld<Run extends BarRun>(run: Run, bars: BarsHeld): Run[] {
  const covered = bars.map((held) =>
    held.length === 0 ? null : held.some((bar) => covers(run, bar)),
  )
  const runs: Run[] = []
  for (const [at, inside] of covered.entries()) {
    if (!inside) continue
    const last = runs.at(-1)
    if (last && covered.slice(last.last + 1, at).every((between) => between === null))
      runs[runs.length - 1] = { ...last, last: at }
    else runs.push({ ...run, first: at, last: at })
  }
  return runs
}

const joined = (runs: readonly BarRun[]): BarRun[] =>
  runs
    .toSorted((a, b) => a.first - b.first)
    .reduce<BarRun[]>((all, run) => {
      const last = all.at(-1)
      return last && run.first <= last.last + 1
        ? [...all.slice(0, -1), { first: last.first, last: Math.max(last.last, run.last) }]
        : [...all, run]
    }, [])

export const runsWith = (runs: readonly BarRun[], added: BarRun): BarRun[] =>
  joined([...runs, added])

export const runsWithout = (runs: readonly BarRun[], { first, last }: BarRun): BarRun[] =>
  runs.flatMap((run) =>
    [
      { first: run.first, last: Math.min(run.last, first - 1) },
      { first: Math.max(run.first, last + 1), last: run.last },
    ].filter((each) => each.first <= each.last && covers(run, each.first)),
  )

export const runsWithin = (runs: readonly BarRun[], { first, last }: BarRun): BarRun[] =>
  runs
    .filter((run) => run.first <= last && run.last >= first)
    .map((run) => ({
      first: Math.max(run.first, first) - first,
      last: Math.min(run.last, last) - first,
    }))
