import { useCallback, useRef, useState } from 'react'
import {
  caretLine,
  fieldClosedBy,
  sungFrom,
  type EditorStore,
  type SheetField,
} from '@/features/edit-score'
import { type Layer } from '@/entities/piece'
import type { Tick } from '@/shared/lib/music'
import type { SettingsStore } from '@/entities/settings'
import { setPracticeToggle, setScoreView } from '@/features/preferences'

function show(settings: SettingsStore, kind: SheetField['kind']) {
  if (kind === 'chord') setScoreView(settings, { chordSymbols: true })
  else if (kind === 'lyrics') setScoreView(settings, { lyrics: true })
  else if (kind === 'fingering') setPracticeToggle(settings, 'fingerNumbers', true)
}

export function useOpenField(store: EditorStore, settings: SettingsStore) {
  const [field, setField] = useState<SheetField | null>(null)
  const back = useRef<{ readonly layer: Layer; readonly tick: Tick } | null>(null)
  const openField = useCallback(
    (next: SheetField | null) => {
      if (next === null) {
        const from = back.current
        back.current = null
        setField(null)
        if (from !== null) store.dispatch({ type: 'layer', ...from })
        return
      }
      const state = store.getState()
      if (fieldClosedBy(next.kind, state) !== null) return
      show(settings, next.kind)
      const { layer, selection, draft, caret, voice } = state
      if (next.kind === 'chord' && layer !== 'chords') {
        back.current = { layer, tick: caret }
        store.dispatch({ type: 'layer', layer: 'chords' })
      } else if (next.kind === 'lyrics') {
        const sung = sungFrom(draft, caret, caretLine(draft, layer, voice)) ?? caret
        if (sung !== caret || selection) store.dispatch({ type: 'place', tick: sung, layer })
      } else if (selection && next.kind !== 'dynamic') store.dispatch({ type: 'deselect' })
      setField(next)
    },
    [store, settings],
  )
  return { field, openField }
}
