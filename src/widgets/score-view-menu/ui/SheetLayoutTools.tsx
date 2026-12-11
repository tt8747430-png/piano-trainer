import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { SheetLayoutPicker } from '@/shared/ui'

export function SheetLayoutTools() {
  const store = useSettingsStoreApi()
  const layout = useSettings((state) => selectScoreView(state).layout)
  return (
    <SheetLayoutPicker
      value={layout}
      onChange={(chosen) => setScoreView(store, { layout: chosen })}
    />
  )
}
