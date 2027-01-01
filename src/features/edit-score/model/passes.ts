import type { PlacedNote } from '@piano/music/arrangement'
import { PLAY_PASSES, playsOnPass, type PlayPass } from '@piano/music'
import { spellNotesAcross } from './chosen'
import { type Draft, type NoteLayer } from '@/entities/piece'
import { isAt, notesOf, withNotes, type Where } from './notes'
import type { EditorState } from './state'

export const playOnPass = (notes: readonly PlacedNote[], pass: PlayPass): boolean =>
  notes.length > 0 && notes.every((n) => playsOnPass(n.marks, pass))

export function passNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  pass: PlayPass,
  turnsOn?: boolean,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const plays = turnsOn === undefined ? playOnPass([...taken], pass) : !turnsOn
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
  (state: EditorState): boolean =>
    playOnPass(spellNotesAcross(state), pass)

export const passesLimited = (state: EditorState): boolean =>
  spellNotesAcross(state).some((n) => n.marks?.passes !== undefined)
