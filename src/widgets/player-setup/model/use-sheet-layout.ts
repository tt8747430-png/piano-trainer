import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import type { OwnLayout } from '@/shared/lib'
import { useOwnLayout } from './layout-context'

export function useSheetLayout(): OwnLayout {
  const store = useSettingsStoreApi()
  const saved = useSettings((state) => selectScoreView(state).layout)
  const own = useOwnLayout()
  return own ?? { layout: saved, onLayout: (layout) => setScoreView(store, { layout }) }
}
