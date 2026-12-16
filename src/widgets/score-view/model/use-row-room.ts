import { LAPTOP, TABLET, useMediaQuery } from '@/shared/lib'

export function useRowRoom(): number {
  const laptop = useMediaQuery(LAPTOP)
  const tablet = useMediaQuery(TABLET)
  return laptop ? 32 : tablet ? 16 : 8
}
