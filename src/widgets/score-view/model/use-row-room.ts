import { useMediaQuery, LAPTOP } from '@/shared/lib'

const TABLET = '(min-width: 40rem)'

export function useRowRoom(): number {
  const laptop = useMediaQuery(LAPTOP)
  const tablet = useMediaQuery(TABLET)
  return laptop ? 32 : tablet ? 16 : 8
}
