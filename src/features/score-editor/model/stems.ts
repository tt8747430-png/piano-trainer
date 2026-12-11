import {
  barTicks,
  LETTERS,
  ON_THE_NOTE,
  TICKS_PER_BEAT,
  topLineStep,
  voiceOf,
  voiceStem,
  writtenShift,
  type BeamMark,
  type NoteMarks,
  type Notehead,
  type Ink,
  type StemSide,
  type Tick,
  fermataOf,
  type FermataHold,
  type TrillAccidental,
  type FinalSpeed,
  type NoteLevel,
  type MarkSize,
} from '@/shared/lib/music'
import { beamGroupAt } from '@/shared/lib/notation'
import { spellNotes } from './chosen'
import { clefAt } from './clefs'
import { isHandLayer, type Draft, type DraftNote, type NoteLayer } from './draft'
import { isAt, notesOf, withNotes, type Where } from './notes'
import type { EditorState } from './state'
import { barAt, meterAt } from './timeline'

const staffStep = (n: DraftNote): number => {
  const midi = n.midi + writtenShift(n.marks)
  const octave = Math.floor((midi - n.spelled.accidental) / 12) - 1
  return octave * 7 + LETTERS.indexOf(n.spelled.letter)
}

function drawnStem(draft: Draft, layer: NoteLayer, group: readonly DraftNote[]): StemSide {
  const first = group[0]
  if (!first) return 'up'
  if (first.voice !== undefined) return voiceStem(first.voice)
  const bar = barAt(draft, first.startTick)
  const end = bar.start + bar.bar.ticks
  if (
    isHandLayer(layer) &&
    draft.hands[layer].some(
      (n) => n.voice !== undefined && n.startTick >= bar.start && n.startTick < end,
    )
  )
    return 'up'
  const middle = topLineStep(clefAt(draft, bar.index, layer)) - 4
  const steps = group.map(staffStep)
  return Math.max(...steps) - middle >= middle - Math.min(...steps) ? 'down' : 'up'
}

function beamOf(draft: Draft, layer: NoteLayer, group: readonly DraftNote[]): DraftNote[] {
  const first = group[0]
  if (!first || first.durationTicks >= TICKS_PER_BEAT) return [...group]
  const bar = barAt(draft, first.startTick)
  const end = bar.start + bar.bar.ticks
  const meter = meterAt(draft, first.startTick)
  const from = end - barTicks(meter)
  const voiced = notesOf(draft, layer).filter(
    (n) => voiceOf(n) === voiceOf(first) && n.startTick >= bar.start && n.startTick < end,
  )
  const lengthAt = (tick: Tick) =>
    Math.max(...voiced.filter((n) => n.startTick === tick).map((n) => n.durationTicks))
  const starts = [...new Set(voiced.map((n) => n.startTick))].sort((a, b) => a - b)
  const short = (tick: Tick) => lengthAt(tick) < TICKS_PER_BEAT
  const at = starts.indexOf(first.startTick)
  const grouping = draft.layout?.beams ?? 'meter'
  const group0 = beamGroupAt(meter, first.startTick - from, grouping)
  const joins = (a: Tick, b: Tick) =>
    a + lengthAt(a) === b &&
    short(a) &&
    short(b) &&
    beamGroupAt(meter, b - from, grouping) === group0
  let left = at
  while (left > 0 && joins(starts[left - 1] ?? 0, starts[left] ?? 0)) left -= 1
  let right = at
  while (right < starts.length - 1 && joins(starts[right] ?? 0, starts[right + 1] ?? 0)) right += 1
  const run = starts.slice(left, right + 1)
  const beat = (tick: Tick) => Math.floor((tick - from) / TICKS_PER_BEAT)
  const kept = run.some((tick) => lengthAt(tick) < TICKS_PER_BEAT / 2)
    ? run.filter((tick) => beat(tick) === beat(first.startTick))
    : run
  return kept.length > 1 ? voiced.filter((n) => kept.includes(n.startTick)) : [...group]
}

export function stemsTo(draft: Draft, layer: NoteLayer, where: Where, side: StemSide): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const set = new Set<DraftNote>()
  for (const n of taken) for (const each of beamOf(draft, layer, [n])) set.add(each)
  if ([...set].every((n) => n.marks?.stem === side)) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) => (set.has(n) ? { ...n, marks: { ...n.marks, stem: side } } : n)),
  )
}

export function flipStems(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const flipped = new Map<DraftNote, StemSide | null>()
  for (const place of new Set(taken.map((n) => `${n.startTick} ${voiceOf(n)}`))) {
    const group = taken.filter((n) => `${n.startTick} ${voiceOf(n)}` === place)
    if (group.some((n) => flipped.has(n))) continue
    const beam = beamOf(draft, layer, group)
    const set = beam.find((n) => n.marks?.stem)?.marks?.stem
    const side = set ? null : drawnStem(draft, layer, beam) === 'up' ? 'down' : 'up'
    for (const n of beam) flipped.set(n, side)
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => {
      if (!flipped.has(n)) return n
      const stem = flipped.get(n)
      const { stem: _was, ...rest } = n.marks ?? {}
      const marks = stem ? { ...rest, stem } : rest
      const { marks: _old, ...plain } = n
      return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
    }),
  )
}

export function flippable(state: EditorState): boolean {
  const { mark } = state
  if (mark)
    return (
      mark.curve !== undefined &&
      (mark.kind === 'slur' ||
        /^tie\d+$/.test(mark.kind) ||
        ON_THE_NOTE.some((each) => each === mark.kind))
    )
  return spellNotes(state).length > 0
}

const withBeam = (n: DraftNote, beam: BeamMark | null): DraftNote => {
  const { beam: _was, ...rest } = n.marks ?? {}
  const marks = beam ? { ...rest, beam } : rest
  const { marks: _old, ...plain } = n
  return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
}

export function beamNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  beam: BeamMark | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  if (beam === null) {
    const reset = new Set(taken)
    return withNotes(
      draft,
      layer,
      notes.map((n) => (reset.has(n) && n.marks?.beam ? withBeam(n, null) : n)),
    )
  }
  const first = Math.min(...taken.map((n) => n.startTick))
  const marked =
    beam === 'join' && taken.some((n) => n.startTick !== first)
      ? taken.filter((n) => n.startTick !== first)
      : taken
  const on = marked.every((n) => n.marks?.beam === beam)
  const chosen = new Set(marked)
  return withNotes(
    draft,
    layer,
    notes.map((n) => (chosen.has(n) ? withBeam(n, on ? null : beam) : n)),
  )
}

export function slashNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const off = taken.every((n) => n.marks?.slash === 'rhythm')
  const slashed = (n: DraftNote): DraftNote => {
    const { slash: _was, head: _head, ...rest } = n.marks ?? {}
    const marks = off ? rest : { ...rest, slash: 'rhythm' as const }
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  const chosen = new Set(taken)
  return withNotes(
    draft,
    layer,
    notes.map((n) => (chosen.has(n) ? slashed(n) : n)),
  )
}

export function headNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  head: Notehead | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const headed = (n: DraftNote): DraftNote => {
    const { head: _was, ...rest } = n.marks ?? {}
    const marks = head ? { ...rest, head } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? headed(n) : n)),
  )
}

export function headOf(state: EditorState): Notehead | null | undefined {
  const heads = new Set(spellNotes(state).map((n) => n.marks?.head ?? null))
  return heads.size === 1 ? [...heads][0] : undefined
}

export function regroupNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const notes = notesOf(draft, layer)
  const regrouped = new Set(notes.filter((n) => isAt(where)(n) && n.marks?.beam))
  if (regrouped.size === 0) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) => (regrouped.has(n) ? withBeam(n, null) : n)),
  )
}

export const canRegroup = (state: EditorState): boolean =>
  spellNotes(state).some((n) => n.marks?.beam !== undefined)

export const beamMarked = (state: EditorState): boolean =>
  spellNotes(state).some((n) => n.marks?.beam !== undefined)

export function beamedAs(state: EditorState, beam: BeamMark): boolean {
  const notes = spellNotes(state)
  return notes.length > 0 && notes.every((n) => n.marks?.beam === beam)
}

export const NOTE_FLAGS = [
  'cue',
  'laissezVibrer',
  'forced',
  'uncautioned',
  'mute',
  'noStem',
  'noHead',
  'noAccid',
  'slurDashed',
  'tieDashed',
  'niente',
  'fingerCautionary',
  'tempoApprox',
  'hairpinWords',
  'tupletNoNumber',
  'dynamicEditorial',
  'tupletNoBracket',
  'pocoAPoco',
  'tempoTextOnly',
  'trillUpper',
  'featherAccel',
  'featherRit',
] as const

const OTHER_FEATHER: Partial<Record<NoteFlag, NoteFlag>> = {
  featherAccel: 'featherRit',
  featherRit: 'featherAccel',
}
export type NoteFlag = (typeof NOTE_FLAGS)[number]

export function flagNotes(draft: Draft, layer: NoteLayer, where: Where, flag: NoteFlag): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const all = [...taken].every((n) => n.marks?.[flag])
  const flagged = (n: DraftNote): DraftNote => {
    const marks: { -readonly [K in keyof NoteMarks]: NoteMarks[K] } = { ...n.marks }
    delete marks[flag]
    const other = OTHER_FEATHER[flag]
    if (other && !all) delete marks[other]
    if (!all) marks[flag] = true
    const { marks: _old, ...kept } = n
    const { courtesy: _bracketed, ...unbracketed } = kept
    const plain = flag === 'uncautioned' && !all ? unbracketed : kept
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? flagged(n) : n)),
  )
}

export const flaggedAs =
  (flag: NoteFlag) =>
  (state: EditorState): boolean => {
    const notes = spellNotes(state)
    return notes.length > 0 && notes.every((n) => n.marks?.[flag])
  }

export function holdFermatas(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  hold: FermataHold | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)).filter((n) => fermataOf(n.marks?.articulations)))
  if (taken.size === 0) return draft
  const held = (n: DraftNote): DraftNote => {
    const { fermataHold: _was, ...rest } = n.marks ?? {}
    const marks = hold ? { ...rest, fermataHold: hold } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? held(n) : n)),
  )
}

export function trillNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  accidental: TrillAccidental | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)).filter((n) => n.marks?.ornament === 'trill'))
  if (taken.size === 0) return draft
  const trilled = (n: DraftNote): DraftNote => {
    const { trillAccidental: _was, ...rest } = n.marks ?? {}
    const marks = accidental ? { ...rest, trillAccidental: accidental } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? trilled(n) : n)),
  )
}

export function speedNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  speed: FinalSpeed | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)).filter((n) => n.marks?.expression !== undefined))
  if (taken.size === 0) return draft
  const sped = (n: DraftNote): DraftNote => {
    const { finalSpeed: _was, ...rest } = n.marks ?? {}
    const marks = speed ? { ...rest, finalSpeed: speed } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? sped(n) : n)),
  )
}

export function inkNotes(draft: Draft, layer: NoteLayer, where: Where, ink: Ink | null): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const inked = (n: DraftNote): DraftNote => {
    const { ink: _was, ...rest } = n.marks ?? {}
    const marks = ink ? { ...rest, ink } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? inked(n) : n)),
  )
}

export function levelNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  level: NoteLevel | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter(isAt(where)))
  if (taken.size === 0) return draft
  const levelled = (n: DraftNote): DraftNote => {
    const { level: _was, ...rest } = n.marks ?? {}
    const marks = level ? { ...rest, level } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? levelled(n) : n)),
  )
}

export function sizeMarks(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  size: MarkSize | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(
    notes
      .filter(isAt(where))
      .filter((n) => n.marks?.dynamic !== undefined || n.marks?.text !== undefined),
  )
  if (taken.size === 0) return draft
  const sized = (n: DraftNote): DraftNote => {
    const { markSize: _was, ...rest } = n.marks ?? {}
    const marks = size ? { ...rest, markSize: size } : rest
    const { marks: _old, ...plain } = n
    return Object.keys(marks).length > 0 ? { ...plain, marks } : plain
  }
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? sized(n) : n)),
  )
}
