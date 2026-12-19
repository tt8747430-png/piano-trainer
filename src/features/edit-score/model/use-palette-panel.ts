import { PAST_PHONE, useMediaQuery } from '@/shared/lib'

export function usePalettePanel(): boolean {
  return useMediaQuery(PAST_PHONE)
}
