import { useCallback, useRef, useState } from 'react'
import {
  caretLine,
  chosenNotes,
  fieldClosedBy,
  sungFrom,
  type EditorStore,
  type SheetField,
} from '@/features/edit-score'
import { changedPlayer, layoutOf, type Layer } from '@/entities/piece'
import type { Tick } from '@piano/music'
import type { SettingsStore } from '@/entities/settings'
import { setPracticeToggle, setScoreView } from '@/features/preferences'

const FROM_NOTE_TO_NOTE: ReadonlySet<SheetField['kind']> = new Set(['fingering', 'text'])

function showChords(store: EditorStore, settings: SettingsStore) {
  setScoreView(settings, { chordSymbols: true })
  const { draft, layoutRef } = store.getState()
  const { chords, players } = layoutOf(draft, layoutRef)
  const [player] = players
  if (!chords && player)
    store.dispatch({ type: 'cast', cast: changedPlayer(draft, player.id, { chords: true }) })
}

function show(store: EditorStore, settings: SettingsStore, kind: SheetField['kind']) {
  if (kind === 'chord') showChords(store, settings)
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
      show(store, settings, next.kind)
      const { layer, selection, draft, caret, voice } = state
      if (next.kind === 'chord' && layer !== 'chords') {
        back.current = { layer, tick: caret }
        store.dispatch({ type: 'layer', layer: 'chords' })
      } else if (next.kind === 'lyrics') {
        const sung = sungFrom(draft, caret, caretLine(draft, layer, voice)) ?? caret
        if (sung !== caret || selection) store.dispatch({ type: 'place', tick: sung, layer })
      } else if (selection && next.kind === 'figures') {
        const ticks = chosenNotes(state).map((n) => n.startTick)
        const [first, last] = [Math.min(...ticks), Math.max(...ticks)]
        if (first < last) {
          store.dispatch({ type: 'place', tick: first, layer })
          setField({ kind: 'figures', until: last })
          return
        }
        store.dispatch({ type: 'deselect' })
      } else if (selection && FROM_NOTE_TO_NOTE.has(next.kind)) store.dispatch({ type: 'deselect' })
      setField(next)
    },
    [store, settings],
  )
  return { field, openField }
}
