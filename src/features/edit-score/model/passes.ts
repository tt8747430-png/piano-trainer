import type { PlacedNote } from '@piano/music/arrangement'
import { PLAY_PASSES, playsOnPass, type PlayPass } from '@piano/music'
import { spellNotes } from './chosen'
import { type Draft, type NoteLayer } from '@/entities/piece'
import { isAt, notesOf, withNotes, type Where } from './notes'
import type { EditorState } from './state'

export function passNotes(draft: Draft, layer: NoteLayer, where: Where, pass: PlayPass): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const plays = [...taken].every((n) => playsOnPass(n.marks, pass))
  const passed = (n: PlacedNote): PlacedNote => {
    const kept = PLAY_PASSES.filter((each) => (each === pass ? !plays : playsOnPass(n.marks, each)))
    if (kept.length === 0) return n
    const { passes: _was, ...rest } = n.marks ?? {}
    const marks = kept.length === PLAY_PASSES.length ? rest : { ...rest, passes: kept }
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? passed(n) : n)),
  )
}

export const playedOnPass =
  (pass: PlayPass) =>
  (state: EditorState): boolean => {
    const chosen = spellNotes(state)
    return chosen.length > 0 && chosen.every((n) => playsOnPass(n.marks, pass))
  }

export const passesLimited = (state: EditorState): boolean =>
  spellNotes(state).some((n) => n.marks?.passes !== undefined)
