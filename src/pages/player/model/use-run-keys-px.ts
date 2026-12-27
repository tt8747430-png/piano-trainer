import { useLaptopKeysPx } from '@/features/playback'
import { LANDSCAPE_PHONE, LOW_PHONE, useMediaQuery } from '@piano/ui/lib'

const PHONE_PX = 112
const LOW_PX = 72

export function useRunKeysPx() {
  const laptopPx = useLaptopKeysPx()
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const low = useMediaQuery(LOW_PHONE)
  return {
    keysPx: laptopPx ?? (low ? LOW_PX : PHONE_PX),
    tapPadPx: laptopPx ?? (onSide ? LOW_PX : PHONE_PX),
  }
}
