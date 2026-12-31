import { NOTE_SPACINGS, type BarMarks } from '@piano/music'

const LEAST_SPREAD = 0.5

export const noteSpread = (spacing: number): number =>
  LEAST_SPREAD + (spacing - NOTE_SPACINGS.from) / (NOTE_SPACINGS.to - NOTE_SPACINGS.from)

export function noteSpreads(
  bars: readonly Pick<BarMarks, 'noteSpacing'>[],
  spacing: number,
): number[] {
  let now = spacing
  return bars.map(({ noteSpacing }) => {
    now = noteSpacing === 'layout' ? spacing : (noteSpacing ?? now)
    return noteSpread(now)
  })
}
