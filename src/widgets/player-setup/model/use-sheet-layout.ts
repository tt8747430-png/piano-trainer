import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import {
  LANDSCAPE_PHONE,
  LAPTOP,
  PHONE_UPRIGHT,
  useMediaQuery,
  PHONE_SHEET_VIEWS,
  SHEET_VIEWS,
  type PhoneSheetView,
} from '@piano/ui/lib'

export type ScoreRoom = 'screen' | 'beside-notes'

interface SheetLayoutChoice {
  readonly layout: PhoneSheetView
  readonly views: readonly PhoneSheetView[]
  readonly onLayout: (layout: PhoneSheetView) => void
}

export function useSheetLayout(room: ScoreRoom = 'screen'): SheetLayoutChoice {
  const store = useSettingsStoreApi()
  const { layout, phoneLayout } = useSettings(selectScoreView)
  const upright = useMediaQuery(PHONE_UPRIGHT)
  const sideways = useMediaQuery(LANDSCAPE_PHONE)
  const laptop = useMediaQuery(LAPTOP)
  if (upright || sideways || (room === 'beside-notes' && !laptop))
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
