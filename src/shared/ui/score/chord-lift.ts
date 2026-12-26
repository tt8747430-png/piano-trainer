import { PHONE_UPRIGHT, useMediaQuery } from '@/shared/lib'
import type { ScoreLayout } from './layout'
import { spaceOf } from './selection'

export const PHONE_LABEL_REM = 0.75
const LABEL_REM = 0.875
const REM_PX = 16
const LABEL_LEADING = 1.5
const CHORD_CLEARANCE = 1.5
const LEAST_CHORD_LIFT = 2

export const useLabelRem = (): number =>
  useMediaQuery(PHONE_UPRIGHT) ? PHONE_LABEL_REM : LABEL_REM

export function useChordLift(
  layout: Pick<ScoreLayout, 'staves'>,
  { row, size, labelled }: { row: number; size: number; labelled: boolean },
): (px: number) => number {
  const labelRem = useLabelRem()
  const labelPx = labelled ? Math.max(PHONE_LABEL_REM, labelRem * size) * REM_PX * LABEL_LEADING : 0
  return (px) =>
    Math.max(LEAST_CHORD_LIFT, Math.min(CHORD_CLEARANCE * spaceOf(layout), row - labelPx - px))
}
