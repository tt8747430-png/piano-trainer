import { type Draft, type DraftNote, type NoteLayer } from '@/entities/piece'
import { isAt, notesOf, withNotes, type Where } from './notes'
import { shownRows } from './rows'
import { selectionSpan } from './caret-moves'
import type { EditorState } from './state'

const stavesFrom = (draft: Draft, layer: NoteLayer): NoteLayer[] => {
  const rows = shownRows(draft).filter((row): row is NoteLayer => row !== 'chords')
  const at = rows.indexOf(layer)
  return at < 0 ? [] : rows.slice(at)
}

function chordsOf(notes: readonly DraftNote[]): DraftNote[][] {
  const byStart = new Map<number, DraftNote[]>()
  for (const note of notes)
    byStart.set(note.startTick, [...(byStart.get(note.startTick) ?? []), note])
  return [...byStart.values()].map((chord) => chord.toSorted((a, b) => b.midi - a.midi))
}

export function explodeNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const staves = stavesFrom(draft, layer)
  const chords = chordsOf(notesOf(draft, layer).filter(isAt(where)))
  const widest = Math.min(staves.length, Math.max(0, ...chords.map((chord) => chord.length)))
  if (widest < 2) return draft
  const from = Math.min(...chords.map(([top]) => top?.startTick ?? Infinity))
  const to = Math.max(...chords.flat().map((n) => n.startTick + n.durationTicks))
  return staves.slice(0, widest).reduce((next, staff, place) => {
    const parts = chords.flatMap((chord) =>
      place === widest - 1 ? chord.slice(place) : chord.slice(place, place + 1),
    )
    const kept = notesOf(next, staff).filter((n) =>
      place === 0 ? !isAt(where)(n) : n.startTick < from || n.startTick >= to,
    )
    return withNotes(next, staff, [...kept, ...parts])
  }, draft)
}

export function implodeNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const [, ...others] = stavesFrom(draft, layer)
  const base = notesOf(draft, layer)
  const sounding = (n: DraftNote, at: number) =>
    n.startTick <= at && at < n.startTick + n.durationTicks
  const added: DraftNote[] = []
  for (const staff of others) {
    for (const note of notesOf(draft, staff).filter(isAt(where))) {
      const all = [...base, ...added]
      const together = all.filter((n) => n.startTick === note.startTick)
      const fits =
        together.length === 0
          ? !all.some((n) => sounding(n, note.startTick))
          : together.every((n) => n.durationTicks === note.durationTicks)
      if (fits && !together.some((n) => n.midi === note.midi)) added.push(note)
    }
  }
  return added.length === 0 ? draft : withNotes(draft, layer, [...base, ...added])
}

export const chordSpan = (state: EditorState): Where =>
  state.selection ? selectionSpan(state.selection) : state.caret

const noteLayer = (state: EditorState): NoteLayer | null =>
  state.layer === 'chords' ? null : state.layer

export const canExplode = (state: EditorState): boolean => {
  const layer = noteLayer(state)
  return layer !== null && explodeNotes(state.draft, layer, chordSpan(state)) !== state.draft
}

export const canImplode = (state: EditorState): boolean => {
  const layer = noteLayer(state)
  return layer !== null && implodeNotes(state.draft, layer, chordSpan(state)) !== state.draft
}
