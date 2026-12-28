import type { Hand } from '@piano/music'
import type { Angles, FingerName } from './fingers'
import table from './hand-poses.json'
import { POSE_TABLE } from './pose-table'

export interface FingerAim {
  readonly dx: number
  readonly black: number
  readonly press: number
}

type Row = readonly (readonly number[])[]

function along(row: Row, at: number, j: number): number {
  const i = Math.floor(at)
  const share = at - i
  const low = row[i]?.[j] ?? 0
  const high = row[Math.min(i + 1, row.length - 1)]?.[j] ?? low
  return low + (high - low) * share
}

const between = (a: number, b: number, share: number) => a + (b - a) * share

export function fingerAngles(side: Hand, finger: FingerName, aim: FingerAim): Angles {
  const poses = table.hands[side][finger]
  const at = Math.min(
    POSE_TABLE.count - 1,
    Math.max(0, (aim.dx - POSE_TABLE.from) / POSE_TABLE.step),
  )
  const press = Math.min(1, Math.max(0, aim.press))
  const black = Math.min(1, Math.max(0, aim.black))
  const angle = (j: number) =>
    between(
      between(along(poses.white.up, at, j), along(poses.white.down, at, j), press),
      between(along(poses.black.up, at, j), along(poses.black.down, at, j), press),
      black,
    )
  return [angle(0), angle(1), angle(2)]
}
