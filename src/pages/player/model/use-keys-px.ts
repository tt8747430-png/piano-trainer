import { useDrawnPiano } from '@/features/playback'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from '@piano/ui/lib'

const KEYS_PX = { phone: 164, side: 96, laptop: 217 } as const
const UNDER_TWO_HANDS_PX = 132

export function useKeysPx(): number {
  const laptop = useMediaQuery(LAPTOP)
  const side = useMediaQuery(LANDSCAPE_PHONE)
  return KEYS_PX[laptop ? 'laptop' : side ? 'side' : 'phone']
}

export function useLoadingKeysPx(): number {
  const { view, hands } = useDrawnPiano()
  const most = useKeysPx()
  return most === KEYS_PX.phone && view === '3d' && hands ? UNDER_TWO_HANDS_PX : most
}
