import { CanvasScale } from '@piano/ui/music'
import { use, useState } from 'react'
import { mainlyTouch } from '@/shared/lib'

const DRAWN = 14
const LEAST_ON_SCREEN = 12

export function useHandleReach(finger: number): number {
  const [touch] = useState(mainlyTouch)
  const scale = use(CanvasScale)
  return touch ? finger : Math.max(DRAWN, Math.ceil(LEAST_ON_SCREEN / scale))
}
