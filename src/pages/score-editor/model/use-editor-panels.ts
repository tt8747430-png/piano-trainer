import { use, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { PanelMemoryContext } from '@piano/ui'
import type { EditSearch } from '@/features/edit-score'
import { useSetSearch } from '@/shared/lib'
import { useKeysPanel } from './use-keys-panel'

export const EDITOR_PANELS = ['score-settings', 'notes', 'notations', 'properties', 'keys'] as const
export type EditorPanelId = (typeof EDITOR_PANELS)[number]

const USUAL = EDITOR_PANELS.filter((id) => id !== 'properties')

export function useEditorPanels() {
  const memory = use(PanelMemoryContext)
  const keys = useKeysPanel()
  const { panel, properties }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const [before, setBefore] = useState<{
    readonly shown: readonly EditorPanelId[]
    readonly panel: EditSearch['panel']
  }>({ shown: USUAL, panel: undefined })
  const isOn = (id: EditorPanelId) =>
    id === 'keys'
      ? !keys.folded
      : id === 'properties'
        ? properties === true
        : !memory.hidden.includes(id)
  const isShown = (id: EditorPanelId) => (id === 'keys' ? keys.shown : isOn(id))
  const show = (ids: readonly EditorPanelId[], on: boolean) => {
    if (ids.includes('keys')) {
      if (ids.includes('properties')) keys.fold(!on)
      else keys.show(on)
    }
    if (ids.includes('properties')) setSearch({ properties: on || undefined })
    memory.hide(
      ids.filter((id) => id !== 'keys' && id !== 'properties'),
      !on,
    )
  }
  const shown = EDITOR_PANELS.filter(isOn)
  const none = shown.length === 0 && !panel
  const toggleAll = () => {
    if (none) {
      show(before.shown, true)
      setSearch({ panel: before.panel })
      return
    }
    setBefore({ shown: shown.length === 0 ? USUAL : shown, panel })
    show(EDITOR_PANELS, false)
    setSearch({ panel: undefined })
  }
  return { isShown, show, none, toggleAll }
}
