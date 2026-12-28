import { sayUndo } from '@piano/ui'
import { useScoreEditorContext } from './editor-context'
import type { EditorStore } from './store'

type History = Pick<EditorStore, 'getState' | 'subscribe'>

export const draftWatch =
  (store: History) =>
  (changed: () => void): (() => void) =>
    store.subscribe((now, was) => {
      if (now.draft !== was.draft) changed()
    })

export function stepsBackTo(store: History, before: unknown): number {
  const { past } = store.getState()
  const at = past.findLastIndex(({ draft }) => draft === before)
  return at < 0 ? 0 : past.length - at
}

export function useUndoableEdit(): <Made>(
  edit: () => Made,
  said: string | ((made: Made) => string),
  undone?: () => void,
) => void {
  const { actions, store } = useScoreEditorContext()
  return (edit, said, undone) => {
    const before = store.getState().draft
    const made = edit()
    if (store.getState().draft === before) return
    sayUndo(
      typeof said === 'string' ? said : said(made),
      () => {
        actions.dispatch({ type: 'undoTo', steps: stepsBackTo(store, before) })
        undone?.()
      },
      draftWatch(store),
    )
  }
}
