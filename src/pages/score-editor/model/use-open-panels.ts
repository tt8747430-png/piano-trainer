import { useRouter, useSearch } from '@tanstack/react-router'
import { use, useState } from 'react'
import { useStore } from 'zustand'
import { notationsStartOpen, selectPropertiesPlace } from '@/entities/views'
import type { EditorPanel, EditSearch } from '@/features/edit-score'
import { useSetSearch } from '@/shared/lib'
import { PanelMemoryContext } from '@piano/ui'
import { ROOMY, TWO_PANELS, useMediaQuery } from '@piano/ui/lib'
import { takenByProperties } from './shared-places'

export function useOpenPanels() {
  const roomy = useMediaQuery(ROOMY)
  const twoPanels = useMediaQuery(TWO_PANELS)
  const { panel, properties }: Partial<EditSearch> = useSearch({ strict: false })
  const setSearch = useSetSearch<EditSearch>()
  const { hidden, hide } = use(PanelMemoryContext)
  const [notations, setNotations] = useState(
    notationsStartOpen({ roomy, twoPanels, panel, hidden }),
  )
  const { views } = useRouter().options.context
  const place = useStore(views, selectPropertiesPlace)
  const taken =
    takenByProperties({ open: properties === true, place, playsByKeys: false }) === 'notations'
  return {
    rail: {
      open: panel ?? ('none' as const satisfies EditorPanel),
      setOpen: (next: EditorPanel) => {
        if (next !== 'none' && !roomy) setNotations(false)
        setSearch({ panel: next === 'none' ? undefined : next })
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
      setOpen: (open: boolean) => setSearch({ properties: open || undefined }),
      place,
      setPlace: (next: typeof place) => views.setState({ propertiesPlace: next }),
    },
  }
}

export type OpenPanels = ReturnType<typeof useOpenPanels>
