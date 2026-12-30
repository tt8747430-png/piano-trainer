import { type EditorAction, markPlaced, useScoreEditorContext } from '@/features/edit-score'

export function useMarkDispatch() {
  const { actions, store } = useScoreEditorContext()
  return (...each: readonly EditorAction[]) => {
    const placed = markPlaced(store.getState())
    if (placed) actions.dispatch(placed)
    for (const action of each)
      actions.dispatch(action.type === 'mark' ? { turnsOn: true, ...action } : action)
  }
}
