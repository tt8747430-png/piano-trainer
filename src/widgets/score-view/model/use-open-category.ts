import { useSettingsStoreApi } from '@/entities/settings'
import { useFoldKeys } from '@/features/playback'
import { barsOf, staffLayer } from '@/entities/piece'
import { setPaletteCategory, setPaletteFolded } from '@/features/preferences'
import type { PrintedSign } from './printed'
import { useEditorActions, useEditorStore, useScoreEditorContext } from '@/features/edit-score'
import { PAST_PHONE, useMediaQuery } from '@piano/ui/lib'

export function useOpenCategory(): (sign: PrintedSign) => void {
  const store = useEditorStore()
  const actions = useEditorActions()
  const { view } = useScoreEditorContext()
  const settings = useSettingsStoreApi()
  const panel = useMediaQuery(PAST_PHONE)
  const keys = useFoldKeys()
  return (sign) => {
    const state = store.getState()
    const start = (sign.kind === 'repeats' && sign.at) || barsOf(state.draft)[sign.bar]?.start || 0
    const layer = sign.kind === 'clef' ? staffLayer(sign.staff) : state.layer
    actions.dispatch({ type: 'place', tick: start, layer, extend: false })
    setPaletteCategory(settings, sign.kind)
    setPaletteFolded(settings, false)
    if (panel) view.openNotations()
    else if (!keys.folded) keys.fold(true)
  }
}
