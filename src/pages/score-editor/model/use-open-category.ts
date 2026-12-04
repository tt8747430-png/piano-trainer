import { useSettingsStoreApi } from '@/entities/settings'
import { useFoldKeys } from '@/features/live-keyboard'
import { barsOf, staffLayer } from '@/features/score-editor'
import { setPaletteCategory, setPaletteFolded } from '@/features/set-preference'
import type { PrintedSign } from '@/widgets/score-sheet'
import { useScoreEditorContext } from './editor-context'
import { usePalettePanel } from './use-palette-panel'

export function useOpenCategory(): (sign: PrintedSign) => void {
  const { store, actions } = useScoreEditorContext()
  const settings = useSettingsStoreApi()
  const panel = usePalettePanel()
  const keys = useFoldKeys()
  return (sign) => {
    const state = store.getState()
    const start = barsOf(state.draft)[sign.bar]?.start ?? 0
    const layer = sign.kind === 'clef' ? staffLayer(sign.staff) : state.layer
    actions.dispatch({ type: 'place', tick: start, layer, extend: false })
    setPaletteCategory(settings, sign.kind)
    if (panel) return
    if (!keys.folded) keys.fold(true)
    setPaletteFolded(settings, false)
  }
}
