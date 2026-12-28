import { useMemo } from 'react'
import { useStore } from 'zustand'
import { selectLayoutTabs, withLayoutTabs, type ViewsStore } from '@/entities/views'

export function useLayoutTabs(store: ViewsStore, song: string) {
  const saved = useStore(store, (state) => selectLayoutTabs(state, song))
  return useMemo(
    () => ({
      saved,
      save: (open: readonly string[]) =>
        store.setState(({ layoutTabs }) => ({
          layoutTabs: withLayoutTabs(layoutTabs, song, open),
        })),
    }),
    [store, song, saved],
  )
}
