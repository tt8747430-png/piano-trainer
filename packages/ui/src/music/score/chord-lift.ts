import { PHONE_UPRIGHT, useMediaQuery } from '../../lib/use-media-query'
import type { ScoreLayout } from './layout'
import { CHORD_PX } from './row-chords'
import { spaceOf } from './selection'

const PHONE_LABEL_REM = 0.75
const LABEL_REM = 0.875
const REM_PX = 16
const LABEL_LEADING = 1.5
const CHORD_CLEARANCE = 1.5
const LEAST_CHORD_LIFT = 2

const useLabelRem = (): number => (useMediaQuery(PHONE_UPRIGHT) ? PHONE_LABEL_REM : LABEL_REM)

const labelRemAt = (labelRem: number, size: number) => Math.max(PHONE_LABEL_REM, labelRem * size)

export const useLabelPx = (size: number): number => labelRemAt(useLabelRem(), size) * REM_PX

export function useLabelSize(size: number, room: number): string {
  const rem = labelRemAt(useLabelRem(), size)
  return `min(${rem}rem, ${Math.max(rem * REM_PX, room / LABEL_LEADING)}px)`
}

export const chordNamesTop = (layout: Pick<ScoreLayout, 'staves'>, size: number): number =>
  CHORD_CLEARANCE * spaceOf(layout) + CHORD_PX * size

export function useChordLift(
  layout: Pick<ScoreLayout, 'staves'>,
  { row, size, labelled }: { row: number; size: number; labelled: boolean },
): (px: number) => number {
  const labelRem = labelRemAt(useLabelRem(), size)
  const labelPx = labelled ? labelRem * REM_PX * LABEL_LEADING : 0
  return (px) =>
    Math.max(LEAST_CHORD_LIFT, Math.min(CHORD_CLEARANCE * spaceOf(layout), row - labelPx - px))
}
