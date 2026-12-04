import type { CellBar } from '@/features/practice'

export function firstBeats(bars: readonly CellBar[]): number[] {
  const firsts: number[] = []
  let counted = 0
  for (const { cells } of bars) {
    firsts.push(counted)
    counted += cells.length
  }
  return firsts
}
