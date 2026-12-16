import { createStore, type StoreApi } from 'zustand/vanilla'
import { type Draft } from '@/entities/piece'
import { reduce } from './editor'
import { initialEditor, type EditorAction, type EditorState } from './state'

export interface EditorStore extends StoreApi<EditorState> {
  dispatch(action: EditorAction): void
  replace(draft: Draft): void
}

export function createEditorStore(
  draft: Draft,
  onChange: (draft: Draft) => void,
  insert?: boolean,
): EditorStore {
  const store = createStore<EditorState>()(() => initialEditor(draft, insert))
  return {
    ...store,
    dispatch(action) {
      const before = store.getState()
      const after = reduce(before, action)
      if (after === before) return
      store.setState(after, true)
      if (after.draft !== before.draft) onChange(after.draft)
    },
    replace(next) {
      store.setState(initialEditor(next, store.getState().insert), true)
    },
  }
}
