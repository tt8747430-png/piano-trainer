import { useMemo } from 'react'
import { NOTE_SIZES, selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'

export function useNoteSize() {
  const store = useSettingsStoreApi()
  const size = useSettings((state) => selectScoreView(state).noteSize)
  return useMemo(
    () => ({
      size,
      sizes: NOTE_SIZES,
      onSize: (chosen: number) => {
        const noteSize = NOTE_SIZES.find((each) => each === chosen)
        if (noteSize !== undefined) setScoreView(store, { noteSize })
      },
    }),
    [store, size],
  )
}
