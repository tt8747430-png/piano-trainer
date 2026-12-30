import { type EditorAction, markPlaced, useScoreEditorContext } from '@/features/edit-score'

export const added = (action: EditorAction): EditorAction =>
  action.type === 'mark' || action.type === 'line' || action.type === 'barMarks'
    ? { turnsOn: true, ...action }
    : action

export function useMarkDispatch() {
  const { actions, store } = useScoreEditorContext()
  return (...each: readonly EditorAction[]) => {
    const placed = markPlaced(store.getState())
    if (placed) actions.dispatch(placed)
    for (const action of each) actions.dispatch(added(action))
  }
}
