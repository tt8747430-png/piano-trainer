import { useLaptopKeysPx } from '@/features/playback'
import { midi, type KeyRange } from '@piano/music'
import { LANDSCAPE_PHONE, LAPTOP, LOW_PHONE, useMediaQuery } from '@piano/ui/lib'

const PHONE_PX = 112
const LOW_PX = 72
const PHONE_KEYS: KeyRange = { from: midi(53), to: midi(79) }
const LAPTOP_KEYS: KeyRange = { from: midi(36), to: midi(96) }

export function useRunKeys() {
  const laptopPx = useLaptopKeysPx()
  const laptop = useMediaQuery(LAPTOP)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const low = useMediaQuery(LOW_PHONE)
  return {
    range: laptop ? LAPTOP_KEYS : PHONE_KEYS,
    keysPx: laptopPx ?? (low ? LOW_PX : PHONE_PX),
    tapPadPx: laptopPx ?? (onSide ? LOW_PX : PHONE_PX),
  }
}
