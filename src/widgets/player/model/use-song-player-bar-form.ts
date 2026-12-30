import { LANDSCAPE_PHONE, LAPTOP, PAST_PHONE, useMediaQuery } from '@piano/ui/lib'
import type { SongPlayerBarForm } from '../ui/SongPlayerBar'

export function useSongPlayerBarForm(): SongPlayerBarForm {
  const laptop = useMediaQuery(LAPTOP)
  const pastPhone = useMediaQuery(PAST_PHONE)
  const phoneOnItsSide = useMediaQuery(LANDSCAPE_PHONE)
  if (laptop) return 'laptop'
  return pastPhone && !phoneOnItsSide ? 'tablet' : 'phone'
}
