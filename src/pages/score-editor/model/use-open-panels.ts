import { useRouter, useSearch } from '@tanstack/react-router'
import { use, useState } from 'react'
import { useStore } from 'zustand'
import {
  NOTES_PANEL,
  notationsStartOpen,
  notesStepAside,
  selectPropertiesPlace,
} from '@/entities/views'
import type { EditorPanel, EditSearch } from '@/features/edit-score'
import { useSetSearch } from '@/shared/lib'
import { PanelMemoryContext } from '@piano/ui'
import { ROOMY, TWO_PANELS, useMediaQuery, WIDE } from '@piano/ui/lib'
import { takenByProperties } from './shared-places'

export function useOpenPanels() {
  const wide = useMediaQuery(WIDE)
  const roomy = useMediaQuery(ROOMY)
  const twoPanels = useMediaQuery(TWO_PANELS)
  const { panel, properties }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const { hidden, hide, windowOf } = use(PanelMemoryContext)
  const [notations, setNotations] = useState(
    notationsStartOpen({ roomy, twoPanels, panel, hidden }),
  )
  const { views } = useRouter().options.context
  const place = useStore(views, selectPropertiesPlace)
  const propertiesBeside = properties === true && place !== 'bottom'
  const taken =
    (propertiesBeside && !wide) ||
    takenByProperties({ open: properties === true, place, playsByKeys: false }) === 'notations'
  const besideAlone = (next: typeof place) =>
    next !== 'bottom' && !wide ? { panel: undefined } : {}
  const notesAside = notesStepAside({
    wide,
    railMode: windowOf('rail')?.mode,
    panel,
    notations: notations && !taken,
    properties: propertiesBeside,
  })
  return {
    notes: {
      aside: notesAside,
      show: () => {
        hide([NOTES_PANEL.panel], false)
        if (!notesAside) return
        setNotations(false)
        setSearch({ panel: undefined, ...(propertiesBeside ? { properties: undefined } : {}) })
      },
    },
    rail: {
      open: panel ?? ('none' as const satisfies EditorPanel),
      setOpen: (next: EditorPanel) => {
        if (next !== 'none' && !roomy) setNotations(false)
        setSearch({
          panel: next === 'none' ? undefined : next,
          ...(next !== 'none' && propertiesBeside && !wide ? { properties: undefined } : {}),
        })
      },
    },
    notations: {
      open: notations && !taken,
      setOpen: (open: boolean) => {
        setNotations(open)
        hide(['notation-signs'], !open)
        if (open) hide(['notations'], false)
        if (open)
          setSearch({
            ...(roomy ? {} : { panel: undefined }),
            ...(taken ? { properties: undefined } : {}),
          })
      },
    },
    properties: {
      open: properties === true,
      setOpen: (open: boolean) =>
        setSearch({ properties: open || undefined, ...(open ? besideAlone(place) : {}) }),
      place,
      setPlace: (next: typeof place) => {
        views.setState({ propertiesPlace: next })
        if (properties) setSearch(besideAlone(next))
      },
    },
  }
}

export type OpenPanels = ReturnType<typeof useOpenPanels>
