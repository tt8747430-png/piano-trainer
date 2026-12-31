import { useState } from 'react'
import { selectSidebar, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setSidebar } from '@/features/preferences'
import { useSidePanelStands } from '@piano/ui'
import { useMediaQuery, WIDE } from '@piano/ui/lib'

export interface SidebarState {
  readonly folded: boolean
  onFold(folded: boolean): void
}

export function useSidebar(): SidebarState {
  const store = useSettingsStoreApi()
  const chosen = useSettings(selectSidebar)
  const wide = useMediaQuery(WIDE)
  const tight = useSidePanelStands() && !wide
  const [openedBeside, setOpenedBeside] = useState(false)
  if (!tight && openedBeside) setOpenedBeside(false)
  return {
    folded: chosen === 'collapsed' || (tight && !openedBeside),
    onFold: (folded) => {
      if (tight) setOpenedBeside(!folded)
      if (!tight || chosen === 'collapsed') setSidebar(store, folded ? 'collapsed' : 'open')
    },
  }
}
