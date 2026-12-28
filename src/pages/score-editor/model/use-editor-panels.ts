import { use, useState } from 'react'
import { useSearch } from '@tanstack/react-router'
import { PanelMemoryContext } from '@piano/ui'
import type { EditSearch } from '@/features/edit-score'
import { useFoldKeys } from '@/features/playback'
import { useSetSearch } from '@/shared/lib'

export const EDITOR_PANELS = ['score-settings', 'notes', 'notations', 'properties', 'keys'] as const
export type EditorPanelId = (typeof EDITOR_PANELS)[number]

const USUAL = EDITOR_PANELS.filter((id) => id !== 'properties')

export function useEditorPanels() {
  const memory = use(PanelMemoryContext)
  const { folded, fold } = useFoldKeys()
  const { panel, properties }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const [before, setBefore] = useState<{
    readonly shown: readonly EditorPanelId[]
    readonly panel: EditSearch['panel']
  }>({ shown: USUAL, panel: undefined })
  const isShown = (id: EditorPanelId) =>
    id === 'keys'
      ? !folded
      : id === 'properties'
        ? properties === true
        : !memory.hidden.includes(id)
  const show = (ids: readonly EditorPanelId[], on: boolean) => {
    if (ids.includes('keys')) fold(!on)
    if (ids.includes('properties')) setSearch({ properties: on || undefined })
    memory.hide(
      ids.filter((id) => id !== 'keys' && id !== 'properties'),
      !on,
    )
  }
  const shown = EDITOR_PANELS.filter(isShown)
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
