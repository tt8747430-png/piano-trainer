import type { PlacedNote } from '@piano/music/arrangement'
import { selectedStaves } from './chord-note'
import { spellNotes } from './chosen'
import type { EditorState } from './state'
import { writtenPitchAt, type PitchView } from './written-pitch'

export function writtenAcross(state: EditorState, view: PitchView): PlacedNote[] {
  const { draft, layer, selection } = state
  return selectedStaves(draft, layer, selection).flatMap((each) => {
    const { noteOf } = writtenPitchAt(draft, state.caret, each, view)
    return spellNotes({ ...state, layer: each }).map(noteOf)
  })
}
