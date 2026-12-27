import { CanvasScale } from '@piano/ui/music'
import { use } from 'react'
import { TOUCH_TARGET } from '../model/printed'

export function useTouchTarget(): number {
  return Math.ceil(TOUCH_TARGET / use(CanvasScale))
}
