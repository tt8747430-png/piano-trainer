import { createContext } from 'react'
import type { EditorStore } from '@/features/edit-score'

export const EditsTakenBack = createContext<() => () => void>(() => () => undefined)

export function editsSince(store: EditorStore): () => void {
  const { draft, past, future } = store.getState()
  return () => {
    if (store.getState().past.at(-1)?.draft !== draft) return
    store.dispatch({ type: 'undo' })
    store.setState({ past, future })
  }
}
