import { createStore, type StoreApi } from 'zustand/vanilla'
import { type Draft } from '@/entities/piece'
import type { CommandId } from './commands'
import { reduce } from './editor'
import { initialEditor, type EditorAction, type EditorState } from './state'

const MOVES_IN_HISTORY: ReadonlySet<EditorAction['type']> = new Set(['undo', 'redo', 'undoTo'])

export interface EditorStore extends StoreApi<EditorState> {
  dispatch(action: EditorAction, command?: CommandId): void
  replace(draft: Draft): void
}

export function createEditorStore(
  draft: Draft,
  onChange: (draft: Draft, was: Draft) => void,
  insert?: boolean,
): EditorStore {
  const store = createStore<EditorState>()(() => initialEditor(draft, insert))
  return {
    ...store,
    dispatch(action, command) {
      const before = store.getState()
      const reduced = reduce(before, action)
      if (reduced === before) return
      const labelled =
        command !== undefined && !MOVES_IN_HISTORY.has(action.type) && reduced.past !== before.past
      const after = labelled ? { ...reduced, command } : reduced
      store.setState(after, true)
      if (after.draft !== before.draft) onChange(after.draft, before.draft)
    },
    replace(next) {
      const { insert: inserts, layoutRef } = store.getState()
      store.setState(initialEditor(next, inserts, layoutRef), true)
    },
  }
}
