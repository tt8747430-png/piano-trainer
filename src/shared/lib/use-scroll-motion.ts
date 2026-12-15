import { REDUCED_MOTION, useMediaQuery } from './use-media-query'

export function useScrollMotion(): ScrollBehavior {
  return useMediaQuery(REDUCED_MOTION) ? 'instant' : 'smooth'
}
