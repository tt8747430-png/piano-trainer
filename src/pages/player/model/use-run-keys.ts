import { useLaptopKeysPx } from '@/features/playback'
import { midi, type KeyRange } from '@piano/music'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@piano/ui/lib'

const PHONE_PX = 112
const SIDEWAYS_PX = 72
const PHONE_KEYS: KeyRange = { from: midi(53), to: midi(79) }
const LAPTOP_KEYS: KeyRange = { from: midi(36), to: midi(96) }

export function useRunKeys() {
  const laptopPx = useLaptopKeysPx()
  const laptop = useMediaQuery(LAPTOP)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const heightPx = laptopPx ?? (onSide ? SIDEWAYS_PX : PHONE_PX)
  return {
    range: laptop ? LAPTOP_KEYS : PHONE_KEYS,
    heightPx,
  }
}
