import { createStore, useStore } from 'zustand'
import type { CanvasZoom } from '@piano/ui/music'

export interface ZoomStore {
  show(zoom: CanvasZoom | null): void
  now(): CanvasZoom | null
  use(): CanvasZoom | null
  useShown(): boolean
}

export function createZoomStore(): ZoomStore {
  const store = createStore<{ readonly zoom: CanvasZoom | null }>(() => ({ zoom: null }))
  return {
    show: (zoom) => store.setState({ zoom }),
    now: () => store.getState().zoom,
    use: () => useStore(store, ({ zoom }) => zoom),
    useShown: () => useStore(store, ({ zoom }) => zoom !== null),
  }
}
