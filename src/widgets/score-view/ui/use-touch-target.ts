import { use } from 'react'
import { CanvasScale } from '@/shared/ui'
import { TOUCH_TARGET } from '../model/printed'

export function useTouchTarget(): number {
  return Math.ceil(TOUCH_TARGET / use(CanvasScale))
}
