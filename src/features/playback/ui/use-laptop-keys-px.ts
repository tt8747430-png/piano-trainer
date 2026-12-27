import { LAPTOP, SHORT_WINDOW, useMediaQuery } from '@piano/ui/lib'

const TALL_PX = 170
const SHORT_PX = 120

export function useLaptopKeysPx(): number | undefined {
  const laptop = useMediaQuery(LAPTOP)
  const short = useMediaQuery(SHORT_WINDOW)
  if (!laptop) return undefined
  return short ? SHORT_PX : TALL_PX
}
