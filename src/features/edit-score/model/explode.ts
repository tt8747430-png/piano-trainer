import { type Draft, type DraftNote, type NoteLayer } from '@/entities/piece'
import { NOTE_VOICES, voiceOf } from '@piano/music'
import { spansFollowing } from './moved-spans'
import { isAt, notesOf, withNotes, type Where } from './notes'
import { writtenIn } from './voices'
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

function explodeVoices(draft: Draft, layer: NoteLayer, where: Where): Draft | null {
  const chosen = notesOf(draft, layer).filter(isAt(where))
  const voices = NOTE_VOICES.filter((voice) => chosen.some((n) => voiceOf(n) === voice))
  const staves = stavesFrom(draft, layer)
  if (voices.length < 2 || staves.length < voices.length) return null
  const from = Math.min(...chosen.map((n) => n.startTick))
  const to = Math.max(...chosen.map((n) => n.startTick + n.durationTicks))
  return voices.reduce((next, voice, place) => {
    const staff = staves[place] ?? layer
    const parts = chosen.filter((n) => voiceOf(n) === voice).map((n) => writtenIn(n, 1))
    const kept = notesOf(next, staff).filter((n) =>
      place === 0 ? !isAt(where)(n) : n.startTick < from || n.startTick >= to,
    )
    return withNotes(next, staff, [...kept, ...parts])
  }, draft)
}

export function explodeNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const byVoice = explodeVoices(draft, layer, where)
  if (byVoice) return byVoice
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
  others.forEach((staff, place) => {
    const own = NOTE_VOICES[place + 1]
    for (const note of notesOf(draft, staff).filter(isAt(where))) {
      const all = [...base, ...added].filter((n) => voiceOf(n) === 1)
      const together = all.filter((n) => n.startTick === note.startTick)
      const fits =
        together.length === 0
          ? !all.some((n) => sounding(n, note.startTick))
          : together.every((n) => n.durationTicks === note.durationTicks)
      if (fits && !together.some((n) => n.midi === note.midi)) added.push(writtenIn(note, 1))
      else if (own !== undefined) added.push(writtenIn(note, own))
    }
  })
  return added.length === 0 ? draft : withNotes(draft, layer, [...base, ...added])
}

export function staffBeside(draft: Draft, layer: NoteLayer, by: 1 | -1): NoteLayer | undefined {
  const rows = shownRows(draft).filter((row): row is NoteLayer => row !== 'chords')
  return rows[rows.indexOf(layer) + by]
}

export function movedToStaff(draft: Draft, layer: NoteLayer, where: Where, by: 1 | -1): Draft {
  const target = staffBeside(draft, layer, by)
  if (target === undefined) return draft
  const notes = notesOf(draft, layer)
  const moving = notes.filter(isAt(where))
  if (moving.length === 0) return draft
  const there = notesOf(draft, target).filter(
    (n) => !moving.some((m) => m.startTick === n.startTick && m.midi === n.midi),
  )
  return {
    ...withNotes(
      withNotes(
        draft,
        layer,
        notes.filter((n) => !moving.includes(n)),
      ),
      target,
      [...there, ...moving.map((n) => writtenIn(n, 1))],
    ),
    spans: spansFollowing(draft, {
      takes: (n) => moving.includes(n),
      to: () => ({ layer: target, voice: 1 }),
    }),
  }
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
