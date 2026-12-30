import { type EditorAction, markPlaced, useScoreEditorContext } from '@/features/edit-score'

export const added = (action: EditorAction): EditorAction =>
  action.type === 'mark' || action.type === 'line' || action.type === 'barMarks'
    ? { turnsOn: true, ...action }
    : action

export function useMarkDispatch() {
  const { actions, store } = useScoreEditorContext()
  return (...each: readonly EditorAction[]) => {
    for (const action of each) {
      const placed = markPlaced(store.getState(), action)
      if (placed) actions.dispatch(placed)
      actions.dispatch(added(action))
    }
  }
}
