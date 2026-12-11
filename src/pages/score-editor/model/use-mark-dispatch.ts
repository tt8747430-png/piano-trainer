import { type EditorAction, markPlaced } from '@/features/edit-score'
import { useScoreEditorContext } from './editor-context'

export function useMarkDispatch() {
  const { actions, store } = useScoreEditorContext()
  return (...each: readonly EditorAction[]) => {
    const placed = markPlaced(store.getState())
    if (placed) actions.dispatch(placed)
    for (const action of each) actions.dispatch(action)
  }
}
