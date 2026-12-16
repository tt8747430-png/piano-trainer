import { useCallback, useRef, useState } from 'react'
import { caretLine, sungFrom, type EditorStore } from '@/features/edit-score'
import { type Layer } from '@/entities/piece'
import type { SheetField } from '@/widgets/score-view'
import { fieldClosedBy, type FieldsShown } from './fields'

export function useOpenField(store: EditorStore, shown: FieldsShown) {
  const [field, setField] = useState<SheetField | null>(null)
  const back = useRef<Layer | null>(null)
  const openField = useCallback(
    (next: SheetField | null) => {
      if (next === null) {
        const from = back.current
        back.current = null
        setField(null)
        if (from !== null) store.dispatch({ type: 'layer', layer: from })
        return
      }
      const state = store.getState()
      if (fieldClosedBy(next.kind, state, shown) !== null) return
      const { layer, selection, draft, caret, voice } = state
      if (next.kind === 'chord' && layer !== 'chords') {
        back.current = layer
        store.dispatch({ type: 'layer', layer: 'chords' })
      } else if (next.kind === 'lyrics') {
        const sung = sungFrom(draft, caret, caretLine(draft, layer, voice)) ?? caret
        if (sung !== caret || selection) store.dispatch({ type: 'place', tick: sung, layer })
      } else if (selection && next.kind !== 'dynamic') store.dispatch({ type: 'deselect' })
      setField(next)
    },
    [store, shown],
  )
  return { field, openField }
}
