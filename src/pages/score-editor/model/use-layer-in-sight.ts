import { useEffect } from 'react'
import { layerInSight, rowsInSight, shownRows, type ScoreEditorValue } from '@/features/edit-score'
import type { StaffId } from '@piano/music/notation'

export function useLayerInSight(
  store: ScoreEditorValue['store'],
  chordSymbols: boolean,
  hidden: readonly StaffId[],
): void {
  useEffect(() => {
    let from = store.getState().layer
    const keepInSight = () => {
      const { layer, draft } = store.getState()
      const to = layerInSight(
        shownRows(draft),
        rowsInSight(draft, { chordSymbols, hidden }),
        from,
        layer,
      )
      from = to
      if (to !== layer) store.dispatch({ type: 'layer', layer: to })
    }
    keepInSight()
    return store.subscribe(keepInSight)
  }, [store, chordSymbols, hidden])
}
