import { createStore, type StoreApi } from 'zustand/vanilla'
import type { Draft } from './draft'
import { reduce } from './editor'
import { initialEditor, type EditMode, type EditorAction, type EditorState } from './state'

export interface EditorStore extends StoreApi<EditorState> {
  dispatch(action: EditorAction): void
  replace(draft: Draft): void
}

export function createEditorStore(
  draft: Draft,
  onChange: (draft: Draft) => void,
  mode?: EditMode,
): EditorStore {
  const store = createStore<EditorState>()(() => initialEditor(draft, mode))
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
      store.setState(initialEditor(next, store.getState().mode), true)
    },
  }
}
