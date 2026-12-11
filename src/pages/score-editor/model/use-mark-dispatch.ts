import type { EditorAction } from '@/features/score-editor'
import { useScoreEditorContext } from './editor-context'
import { markPlaced } from './mark-place'

export function useMarkDispatch() {
  const { actions, store } = useScoreEditorContext()
  return (...each: readonly EditorAction[]) => {
    const placed = markPlaced(store.getState())
    if (placed) actions.dispatch(placed)
    for (const action of each) actions.dispatch(action)
  }
}
