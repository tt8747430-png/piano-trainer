import type { PlacedNote } from '@piano/music/arrangement'
import { versesTogether, type Draft, type DraftSpan, type NoteLayer } from '@/entities/piece'
import { NOTE_VOICES, voiceOf, type NoteVoice, type Tick } from '@piano/music'
import { carried, voiceTaken, spanIn, spansFollowing } from './moved-spans'
import { changedHand, doublesJoined, isAt, notesOf, withNotes, type Where } from './notes'
import { writtenIn } from './voices'
import { noteRows } from './chord-note'
import type { Stretch } from './rows'
import { selectionSpan } from './caret-moves'
import type { EditorState } from './state'

const stavesFrom = (draft: Draft, layer: NoteLayer, where: Stretch): NoteLayer[] => {
  const rows = noteRows(draft, where)
  const at = rows.indexOf(layer)
  return at < 0 ? [] : rows.slice(at)
}

function chordsOf(notes: readonly PlacedNote[]): PlacedNote[][] {
  const byStart = new Map<number, PlacedNote[]>()
  for (const note of notes)
    byStart.set(note.startTick, [...(byStart.get(note.startTick) ?? []), note])
  return [...byStart.values()].map((chord) => chord.toSorted((a, b) => b.midi - a.midi))
}

function withPartSpans(
  draft: Draft,
  before: Draft,
  written: { readonly from: Tick; readonly to: Tick; readonly on: readonly NoteLayer[] },
  parts: readonly DraftSpan[],
): Draft {
  const stay = before.spans.filter(
    (span) =>
      span.ossia ||
      !written.on.includes(span.layer) ||
      span.from < written.from ||
      span.from >= written.to,
  )
  return { ...draft, spans: [...stay, ...parts] }
}

const roomMade = (notes: readonly PlacedNote[], from: Tick, to: Tick): PlacedNote[] =>
  notes
    .filter((n) => n.startTick < from || n.startTick >= to)
    .map((n) =>
      n.startTick < from && n.startTick + n.durationTicks > from
        ? { ...n, durationTicks: from - n.startTick }
        : n,
    )

function explodeVoices(draft: Draft, layer: NoteLayer, where: Stretch): Draft | null {
  const chosen = notesOf(draft, layer).filter(isAt(where))
  const voices = NOTE_VOICES.filter((voice) => chosen.some((n) => voiceOf(n) === voice))
  const staves = stavesFrom(draft, layer, where)
  if (voices.length < 2 || staves.length < voices.length) return null
  const from = Math.min(...chosen.map((n) => n.startTick))
  const to = Math.max(...chosen.map((n) => n.startTick + n.durationTicks))
  const exploded = voices.reduce((next, voice, place) => {
    const staff = staves[place] ?? layer
    const parts = chosen.filter((n) => voiceOf(n) === voice).map((n) => writtenIn(n, 1))
    const kept =
      place === 0
        ? notesOf(next, staff).filter((n) => !isAt(where)(n))
        : roomMade(notesOf(next, staff), from, to)
    return withNotes(next, staff, [...kept, ...parts.map((n) => changedHand(n, layer, staff))])
  }, draft)
  const own = draft.spans.filter((span) => span.layer === layer && !span.ossia)
  const moves = own.map((span) =>
    carried(draft, span, (n) => chosen.includes(n))
      ? spanIn(span, { layer: staves[voices.indexOf(voiceOf(span))] ?? layer, voice: 1 })
      : span,
  )
  const over = staves.slice(1, voices.length)
  const others = { ...draft, spans: draft.spans.filter((span) => !own.includes(span)) }
  return withPartSpans(exploded, others, { from, to, on: over }, moves)
}

export function explodeNotes(draft: Draft, layer: NoteLayer, where: Stretch): Draft {
  const byVoice = explodeVoices(draft, layer, where)
  if (byVoice) return byVoice
  const staves = stavesFrom(draft, layer, where)
  const chords = chordsOf(notesOf(draft, layer).filter(isAt(where)))
  const widest = Math.min(staves.length, Math.max(0, ...chords.map((chord) => chord.length)))
  if (widest < 2) return draft
  const from = Math.min(...chords.map(([top]) => top?.startTick ?? Infinity))
  const to = Math.max(...chords.flat().map((n) => n.startTick + n.durationTicks))
  const exploded = staves.slice(0, widest).reduce((next, staff, place) => {
    const parts = chords.flatMap((chord) =>
      place === widest - 1 ? chord.slice(place) : chord.slice(place, place + 1),
    )
    const kept =
      place === 0
        ? notesOf(next, staff).filter((n) => !isAt(where)(n))
        : roomMade(notesOf(next, staff), from, to)
    return withNotes(next, staff, [...kept, ...parts.map((n) => changedHand(n, layer, staff))])
  }, draft)
  const over = staves.slice(1, widest)
  const chosen = chords.flat()
  const copied = draft.spans.filter(
    (span) => span.layer === layer && carried(draft, span, (n) => chosen.includes(n)),
  )
  const parts = over.flatMap((staff) =>
    copied.map((span) => spanIn(span, { layer: staff, voice: 1 })),
  )
  return withPartSpans(exploded, draft, { from, to, on: over }, parts)
}

const wordsClash = ({ lyrics = [] }: PlacedNote, { lyrics: others = [] }: PlacedNote): boolean =>
  lyrics.some((sung, verse) => {
    const other = others[verse]
    return sung && other && sung.text !== other.text
  })

const fitsIn = (notes: readonly PlacedNote[], note: PlacedNote, voice: NoteVoice): boolean =>
  notes.every(
    (n) =>
      voiceOf(n) !== voice ||
      n.startTick >= note.startTick + note.durationTicks ||
      n.startTick + n.durationTicks <= note.startTick ||
      (n.startTick === note.startTick &&
        n.durationTicks === note.durationTicks &&
        n.midi !== note.midi &&
        !wordsClash(n, note)),
  )

export function implodeNotes(draft: Draft, layer: NoteLayer, where: Stretch): Draft {
  const [, ...others] = stavesFrom(draft, layer, where)
  const base = notesOf(draft, layer)
  const added: PlacedNote[] = []
  const written = new Map<PlacedNote, NoteVoice>()
  const add = (note: PlacedNote, voice: NoteVoice, staff: NoteLayer) => {
    added.push(writtenIn(changedHand(note, staff, layer), voice))
    written.set(note, voice)
  }
  const fits = (note: PlacedNote, voice: NoteVoice) => fitsIn([...base, ...added], note, voice)
  others.forEach((staff, place) => {
    const own = NOTE_VOICES[place + 1]
    const voices = [1, ...(own === undefined ? [] : [own]), ...NOTE_VOICES] as const
    for (const note of notesOf(draft, staff).filter(isAt(where))) {
      const voice = voices.find((each) => fits(note, each)) ?? own
      if (voice !== undefined) add(note, voice, staff)
    }
  })
  if (added.length === 0) return draft
  const spans = [...draft.spans]
  for (const span of draft.spans) {
    const voice = voiceTaken(draft, span, written)
    if (voice === null) continue
    const stands = spans.some(
      (each) =>
        each.layer === layer &&
        !each.ossia &&
        each.kind === span.kind &&
        voiceOf(each) === voice &&
        each.from === span.from &&
        each.to === span.to,
    )
    if (!stands) spans.push(spanIn(span, { layer, voice }))
  }
  return { ...withNotes(draft, layer, doublesJoined([...base, ...added])), spans }
}

export function staffBeside(
  draft: Draft,
  layer: NoteLayer,
  where: Stretch,
  by: 1 | -1,
): NoteLayer | undefined {
  const rows = noteRows(draft, where)
  return rows[rows.indexOf(layer) + by]
}

export function movedToStaff(draft: Draft, layer: NoteLayer, where: Where, by: 1 | -1): Draft {
  const notes = notesOf(draft, layer)
  const moving = notes.filter(isAt(where))
  const target = moving[0] && staffBeside(draft, layer, moving[0].startTick, by)
  if (target === undefined) return draft
  const doubles = (n: PlacedNote) => (m: PlacedNote) =>
    m.startTick === n.startTick && m.midi === n.midi && !wordsClash(m, n)
  const standing = notesOf(draft, target)
  const there = standing.filter((n) => !moving.some(doubles(n)))
  const sung = (n: PlacedNote): PlacedNote => {
    const lyrics = versesTogether(n.lyrics, standing.find(doubles(n))?.lyrics)
    return lyrics.some(Boolean) ? { ...n, lyrics } : n
  }
  const landed = [...there]
  const voices = new Map<NoteVoice, NoteVoice>()
  for (const voice of NOTE_VOICES) {
    const own = moving.filter((n) => voiceOf(n) === voice)
    if (own.length === 0) continue
    const free = NOTE_VOICES.find((each) => own.every((n) => fitsIn(landed, n, each))) ?? voice
    voices.set(voice, free)
    landed.push(...own.map(({ cross: _crossed, ...n }) => writtenIn(sung(n), free)))
  }
  return {
    ...withNotes(
      withNotes(
        draft,
        layer,
        notes.filter((n) => !moving.includes(n)),
      ),
      target,
      landed,
    ),
    spans: spansFollowing(draft, {
      takes: (n) => moving.includes(n),
      to: ({ voice }) => ({ layer: target, voice: voices.get(voice) ?? voice }),
    }),
  }
}

export const chordSpan = (state: EditorState): Stretch =>
  state.selection ? selectionSpan(state.selection) : state.caret

const noteLayer = (state: EditorState): NoteLayer | null =>
  state.layer === 'chords' ? null : state.layer

export const canExplode = (state: EditorState): boolean => {
  const layer = noteLayer(state)
  return layer !== null && explodeNotes(state.draft, layer, chordSpan(state)) !== state.draft
}

export const canImplode = (state: EditorState): boolean => {
  const layer = noteLayer(state)
  return (
    layer !== null &&
    stavesFrom(state.draft, layer, chordSpan(state))
      .slice(1)
      .some((staff) => notesOf(state.draft, staff).some(isAt(chordSpan(state))))
  )
}
