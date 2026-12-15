import { useMediaQuery } from '@/shared/lib'

const PANEL_ROOM = '(min-width: 48rem)'

export function usePalettePanel(): boolean {
  return useMediaQuery(PANEL_ROOM)
}
