import type { HandId } from '@/entities/piece'
import { voiceField, voiceOf, type NoteVoice, type Tick } from '@/shared/lib/music'
import {
  isHandLayer,
  type DraftBar,
  type DraftNote,
  type Draft,
  type Layer,
  type NoteLayer,
} from './draft'
import { clearUnder, makeRoom, notesOf, oneLine, reaching, spelledIn, withNotes } from './notes'
import type { InsertScope, TickSpan } from './state'
import { totalTicks } from './timeline'
import { withOssia } from './ossia'

export interface BarsClip {
  readonly kind: 'bars'
  readonly bars: readonly DraftBar[]
  readonly staves: readonly (readonly DraftNote[])[]
  readonly hands: Readonly<Record<HandId, readonly DraftNote[]>>
}

export interface NotesClip {
  readonly kind: 'notes'
  readonly layer: NoteLayer
  readonly notes: readonly DraftNote[]
  readonly ticks: Tick
  readonly below?: readonly (readonly DraftNote[])[]
}

export type Clip = BarsClip | NotesClip

export const clipFits = (clip: Clip, layer: Layer): boolean =>
  (clip.kind === 'bars') === (layer === 'chords')

export function copyNotes(draft: Draft, layer: NoteLayer, { from, to }: TickSpan): NotesClip {
  const notes = notesOf(draft, layer)
    .filter((n) => n.startTick >= from && n.startTick < to)
    .map((n) => ({ ...n, startTick: n.startTick - from }))
  return { kind: 'notes', layer, notes, ticks: to - from }
}

function fitTo({ notes, ticks }: NotesClip, layer: NoteLayer): DraftNote[] {
  if (isHandLayer(layer)) return [...notes]
  return oneLine(notes).map(({ finger: _finger, ...n }) =>
    n.startTick + n.durationTicks > ticks ? { ...n, durationTicks: ticks - n.startTick } : n,
  )
}

export function pasteNotes(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
  insert: boolean,
  scope: InsertScope = 'voice',
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const placed = fitTo(clip, layer).map((n) => ({ ...n, startTick: n.startTick + at }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const roomy = insert ? makeRoom(draft, layer, at, clip.ticks, scope) : draft
  const grown = last > totalTicks(roomy) ? reaching(roomy, last - 1) : roomy
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  return { draft: withNotes(grown, layer, [...clearUnder(grown, layer, at, end), ...written]), end }
}

export function pasteAsOssia(
  draft: Draft,
  hand: HandId,
  at: Tick,
  clip: NotesClip,
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const placed = clip.notes.map(({ lyrics: _lyrics, ...n }) => ({
    ...n,
    startTick: n.startTick + at,
  }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const grown = last > totalTicks(draft) ? reaching(draft, last - 1) : draft
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  const kept = (grown.ossia?.[hand] ?? []).filter((n) => n.startTick < at || n.startTick >= end)
  return { draft: withOssia(grown, hand, [...kept, ...written]), end }
}

export function pasteIntoVoice(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
  voice: NoteVoice,
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const placed = clip.notes.map(({ voice: _voice, ...n }) => ({
    ...n,
    startTick: n.startTick + at,
    ...voiceField(voice),
  }))
  const last = Math.max(end, ...placed.map((n) => n.startTick + n.durationTicks))
  const grown = last > totalTicks(draft) ? reaching(draft, last - 1) : draft
  const written = placed.map((n) => ({ ...n, ...spelledIn(grown, n.midi, n.startTick) }))
  const kept = notesOf(grown, layer).filter(
    (n) => voiceOf(n) !== voice || n.startTick < at || n.startTick >= end,
  )
  return { draft: withNotes(grown, layer, [...kept, ...written]), end }
}

export function pasteArticulations(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  clip: NotesClip,
): { readonly draft: Draft; readonly end: Tick } {
  const end = at + clip.ticks
  const notes = notesOf(draft, layer)
  let changed = false
  const next = notes.map((n) => {
    if (n.startTick < at || n.startTick >= end) return n
    const articulations = [
      ...new Set(
        clip.notes
          .filter((each) => each.startTick === n.startTick - at)
          .flatMap((each) => each.marks?.articulations ?? []),
      ),
    ]
    if (articulations.length === 0) return n
    changed = true
    return { ...n, marks: { ...n.marks, articulations } }
  })
  return { draft: changed ? withNotes(draft, layer, next) : draft, end }
}
