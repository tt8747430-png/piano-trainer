import { selectKeyboard, useSettings, type KeyboardSettings } from '@/entities/settings'
import { draws3D } from '@piano/ui/music'

export function useDrawnPiano(): KeyboardSettings & { readonly has3D: boolean } {
  const chosen = useSettings(selectKeyboard)
  const has3D = draws3D()
  return { ...chosen, view: has3D ? chosen.view : '2d', has3D }
}
