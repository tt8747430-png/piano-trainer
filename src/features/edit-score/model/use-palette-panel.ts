import { PAST_PHONE, useMediaQuery } from '@piano/ui/lib'

export function usePalettePanel(): boolean {
  return useMediaQuery(PAST_PHONE)
}
