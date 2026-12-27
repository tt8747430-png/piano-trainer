import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { LANDSCAPE_PHONE, PHONE_UPRIGHT, useMediaQuery } from '@piano/ui/lib'
import { PHONE_SHEET_VIEWS, SHEET_VIEWS, type PhoneSheetView } from '@/shared/lib'

interface SheetLayoutChoice {
  readonly layout: PhoneSheetView
  readonly views: readonly PhoneSheetView[]
  readonly onLayout: (layout: PhoneSheetView) => void
}

export function useSheetLayout(): SheetLayoutChoice {
  const store = useSettingsStoreApi()
  const { layout, phoneLayout } = useSettings(selectScoreView)
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  if (upright || sideways)
    return {
      layout: phoneLayout,
      views: PHONE_SHEET_VIEWS,
      onLayout: (next) => setScoreView(store, { phoneLayout: next }),
    }
  return {
    layout,
    views: SHEET_VIEWS,
    onLayout: (next) => setScoreView(store, { layout: next === 'reflow' ? 'page' : next }),
  }
}
