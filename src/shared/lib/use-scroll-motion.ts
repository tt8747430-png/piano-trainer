import { REDUCED_MOTION, useMediaQuery } from '@piano/ui/lib'

export function useScrollMotion(): ScrollBehavior {
  return useMediaQuery(REDUCED_MOTION) ? 'instant' : 'smooth'
}
