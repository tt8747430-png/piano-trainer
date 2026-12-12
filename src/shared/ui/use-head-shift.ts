import { use, type CSSProperties } from 'react'
import { HEAD_STEP, LabelShiftsShown } from './score/label-shifts'

export function useHeadShift(key: string): CSSProperties | undefined {
  const y = use(LabelShiftsShown)[key]?.y ?? 0
  return y === 0 ? undefined : { translate: `0 ${y * HEAD_STEP}px` }
}
