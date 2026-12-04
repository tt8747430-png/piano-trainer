import { selectSectionFolded, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setSectionFolded } from '@/features/set-preference'
import type { Fold } from '@/shared/ui'

export function useFold(id: string): Fold {
  const store = useSettingsStoreApi()
  const folded = useSettings(selectSectionFolded(id))
  return { open: !folded, toggle: () => setSectionFolded(store, id, !folded) }
}
