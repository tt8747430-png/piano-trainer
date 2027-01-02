import type { PlacedNote } from '@piano/music/arrangement'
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
  type FingerLook,
} from '@piano/music'
import { beamPlaceAt } from '@piano/music/notation'
import { selectedStaves } from './chord-note'
import { spellNotes, spellNotesAcross } from './chosen'
import { clefAt } from './clefs'
import { movedByGrid } from './grid'
import { type Draft, type NoteLayer, barAt, forcesOf, meterAt } from '@/entities/piece'
import { tiedMidi } from './mark-edits'
import { remarked, withNoteMark } from './note-marks'
import { isAt, notesOf, withNotes, type Where } from './notes'
import type { VoicePlace } from './spans'
import type { EditorState } from './state'

const stepOnStaff = (n: PlacedNote): number => {
  const midi = n.midi + writtenShift(n.marks)
  const octave = Math.floor((midi - n.spelled.accidental) / 12) - 1
  return octave * 7 + LETTERS.indexOf(n.spelled.letter)
}

function drawnStem(draft: Draft, layer: NoteLayer, group: readonly PlacedNote[]): StemSide {
  const first = group[0]
  if (!first) return 'up'
  if (first.voice !== undefined) return voiceStem(first.voice)
  const bar = barAt(draft, first.startTick)
  const end = bar.start + bar.bar.ticks
  if (
    notesOf(draft, layer).some(
      (n) => n.voice !== undefined && n.startTick >= bar.start && n.startTick < end,
    )
  )
    return 'up'
  const middle = topLineStep(clefAt(draft, bar.index, layer)) - 4
  const steps = group.map(stepOnStaff)
  return Math.max(...steps) - middle >= middle - Math.min(...steps) ? 'down' : 'up'
}

function beamOf(draft: Draft, layer: NoteLayer, group: readonly PlacedNote[]): PlacedNote[] {
  const first = group[0]
  if (!first || first.durationTicks >= TICKS_PER_BEAT) return [...group]
  const bar = barAt(draft, first.startTick)
  const end = bar.start + bar.bar.ticks
  const meter = meterAt(draft, first.startTick)
  const { grouping: beats } = forcesOf(draft)[bar.index] ?? {}
  const from = end - barTicks(meter)
  const voiced = notesOf(draft, layer).filter(
    (n) => voiceOf(n) === voiceOf(first) && n.startTick >= bar.start && n.startTick < end,
  )
  const lengthAt = (tick: Tick) =>
    Math.max(...voiced.filter((n) => n.startTick === tick).map((n) => n.durationTicks))
  const starts = [...new Set(voiced.map((n) => n.startTick))].sort((a, b) => a - b)
  const short = (tick: Tick) => lengthAt(tick) < TICKS_PER_BEAT
  const at = starts.indexOf(first.startTick)
  const grouping = draft.notation.beams ?? 'timeSignature'
  const placeOf = (tick: Tick) => beamPlaceAt(meter, tick - from, grouping, beats)
  const here = placeOf(first.startTick)
  const joins = (a: Tick, b: Tick) =>
    a + lengthAt(a) === b && short(a) && short(b) && placeOf(b).group === here.group
  let left = at
  while (left > 0 && joins(starts[left - 1] ?? 0, starts[left] ?? 0)) left -= 1
  let right = at
  while (right < starts.length - 1 && joins(starts[right] ?? 0, starts[right + 1] ?? 0)) right += 1
  const run = starts.slice(left, right + 1)
  const kept = run.some((tick) => lengthAt(tick) < TICKS_PER_BEAT / 2)
    ? run.filter((tick) => placeOf(tick).pulse === here.pulse)
    : run
  return kept.length > 1 ? voiced.filter((n) => kept.includes(n.startTick)) : [...group]
}

export function stemsTo(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  side: StemSide | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const set = new Set<PlacedNote>()
  for (const n of taken) for (const each of beamOf(draft, layer, [n])) set.add(each)
  if ([...set].every((n) => (n.marks?.stem ?? null) === side)) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) => (set.has(n) ? withNoteMark(n, 'stem', side) : n)),
  )
}

export function flipStems(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const flipped = new Map<PlacedNote, StemSide | null>()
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
      const stem = flipped.get(n)
      return stem === undefined ? n : withNoteMark(n, 'stem', stem)
    }),
  )
}

export function flippable(state: EditorState): boolean {
  const { mark } = state
  if (mark)
    return (
      mark.curve !== undefined &&
      (mark.kind === 'slur' ||
        mark.kind === 'tie' ||
        tiedMidi(mark.kind) !== null ||
        ON_THE_NOTE.some((each) => each === mark.kind))
    )
  return spellNotesAcross(state).length > 0
}

export function markedWhere<K extends keyof NoteMarks>(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  key: K,
  value: NoteMarks[K] | null,
  carries: (n: PlacedNote) => boolean = () => true,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(notes.filter((n) => isAt(where)(n) && carries(n)))
  if (taken.size === 0) return draft
  return withNotes(
    draft,
    layer,
    notes.map((n) => (taken.has(n) ? withNoteMark(n, key, value) : n)),
  )
}

function beamTargets(notes: readonly PlacedNote[], beam: BeamMark): readonly PlacedNote[] {
  const first = Math.min(...notes.map((n) => n.startTick))
  return beam === 'join' && notes.some((n) => n.startTick !== first)
    ? notes.filter((n) => n.startTick !== first)
    : notes
}

export function carriesBeam(notes: readonly PlacedNote[], beam: BeamMark): boolean {
  const marked = beamTargets(notes, beam)
  return marked.length > 0 && marked.every((n) => n.marks?.beam === beam)
}

export function beamNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  beam: BeamMark | null,
  turnsOn?: boolean,
): Draft {
  if (beam === null) return regroupNotes(draft, layer, where)
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const marked = beamTargets(taken, beam)
  const on = turnsOn ?? !carriesBeam(taken, beam)
  const chosen = new Set(marked)
  return withNotes(
    draft,
    layer,
    notes.map((n) => (chosen.has(n) ? withNoteMark(n, 'beam', on ? beam : null) : n)),
  )
}

export function stemTickAt(draft: Draft, { layer, voice }: VoicePlace, tick: Tick): Tick {
  const notes = notesOf(draft, layer).filter((n) => voiceOf(n) === voice)
  const sounding = notes.filter((n) => n.startTick <= tick && tick < n.startTick + n.durationTicks)
  return sounding.length > 0 ? Math.max(...sounding.map((n) => n.startTick)) : tick
}

const EIGHTH = TICKS_PER_BEAT / 2

export function beamedAsEighths(
  draft: Draft,
  { layer, voice }: VoicePlace,
  first: Tick,
  last: Tick,
): Draft {
  const notes = notesOf(draft, layer)
  const second = first + EIGHTH
  const alone = withNotes(
    draft,
    layer,
    notes.filter((n) => voiceOf(n) === voice),
  )
  const pulled =
    last === second ? alone : movedByGrid(alone, layer, { from: last, to: last + 1 }, second - last)
  if (pulled === null) return draft
  const eighths = notesOf(pulled, layer).map((n) => {
    if (n.startTick !== first && n.startTick !== second) return n
    const short = { ...n, durationTicks: Math.min(n.durationTicks, EIGHTH) }
    return n.startTick === second ? withNoteMark(short, 'beam', 'join') : short
  })
  return withNotes(pulled, layer, [...eighths, ...notes.filter((n) => voiceOf(n) !== voice)])
}

export const carriesRhythmSlash = (notes: readonly PlacedNote[]): boolean =>
  notes.length > 0 && notes.every((n) => n.marks?.slash === 'rhythm')

export function slashNotes(draft: Draft, layer: NoteLayer, where: Where, turnsOn?: boolean): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length === 0) return draft
  const off = turnsOn === undefined ? carriesRhythmSlash(taken) : !turnsOn
  const slashed = (n: PlacedNote): PlacedNote =>
    remarked(n, (marks) => {
      delete marks.head
      if (off) delete marks.slash
      else marks.slash = 'rhythm'
    })
  const chosen = new Set(taken)
  return withNotes(
    draft,
    layer,
    notes.map((n) => (chosen.has(n) ? slashed(n) : n)),
  )
}

export const headNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  head: Notehead | null,
): Draft => markedWhere(draft, layer, where, 'head', head)

export function headOf(state: EditorState): Notehead | null | undefined {
  const heads = new Set(spellNotesAcross(state).map((n) => n.marks?.head ?? null))
  return heads.size === 1 ? [...heads][0] : undefined
}

export const regroupNotes = (draft: Draft, layer: NoteLayer, where: Where): Draft =>
  markedWhere(draft, layer, where, 'beam', null, (n) => n.marks?.beam !== undefined)

export const beamMarked = (state: EditorState): boolean =>
  spellNotesAcross(state).some((n) => n.marks?.beam !== undefined)

export function beamedAs(state: EditorState, beam: BeamMark): boolean {
  const marked = selectedStaves(state.draft, state.layer, state.selection).flatMap((layer) =>
    beamTargets(spellNotes({ ...state, layer }), beam),
  )
  return marked.length > 0 && marked.every((n) => n.marks?.beam === beam)
}

export type NoteFlag =
  | PairedFlag
  | 'cue'
  | 'laissezVibrer'
  | 'forced'
  | 'uncautioned'
  | 'mute'
  | 'noStem'
  | 'noHead'
  | 'noAccid'
  | 'tieDashed'
  | 'fingerCautionary'
  | 'fingerEditorial'
  | 'tupletNoNumber'
  | 'dynamicEditorial'
  | 'dynamicLinked'
  | 'dynamicVoice'
  | 'beamCentred'
  | 'tupletNoBracket'
  | 'trillUpper'

type PairedFlag = 'featherAccel' | 'featherRit' | 'beamletLeft' | 'beamletRight'

const PAIRED: Readonly<Record<PairedFlag, Pick<NoteMarks, 'feather' | 'beamlet'>>> = {
  featherAccel: { feather: 'accel' },
  featherRit: { feather: 'rit' },
  beamletLeft: { beamlet: 'left' },
  beamletRight: { beamlet: 'right' },
}

const isPaired = (flag: NoteFlag): flag is PairedFlag => flag in PAIRED

function hasFlag(marks: NoteMarks | undefined, flag: NoteFlag): boolean {
  if (!isPaired(flag)) return marks?.[flag] !== undefined
  const { feather, beamlet } = PAIRED[flag]
  return feather ? marks?.feather === feather : marks?.beamlet === beamlet
}

function withFlag(marks: NoteMarks, flag: NoteFlag, on: boolean): NoteMarks {
  if (on) return { ...marks, ...(isPaired(flag) ? PAIRED[flag] : { [flag]: true }) }
  const kept: { -readonly [K in keyof NoteMarks]: NoteMarks[K] } = { ...marks }
  if (!isPaired(flag)) delete kept[flag]
  else if (PAIRED[flag].feather) delete kept.feather
  else delete kept.beamlet
  return kept
}

export const flagTurnsOn = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  flag: NoteFlag,
): boolean | null => {
  const taken = takingFlag(notesOf(draft, layer).filter(isAt(where)), flag)
  return taken.length === 0 ? null : !taken.every((n) => hasFlag(n.marks, flag))
}

export function flagNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  flag: NoteFlag,
  turnsOn?: boolean,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = new Set(takingFlag(notes.filter(isAt(where)), flag))
  if (taken.size === 0) return draft
  const all = turnsOn === undefined ? [...taken].every((n) => hasFlag(n.marks, flag)) : !turnsOn
  const flagged = (n: PlacedNote): PlacedNote => {
    const marks = withFlag(n.marks ?? {}, flag, !all)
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

export function inputMarked(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  { forced, slashed }: { readonly forced: boolean; readonly slashed: boolean },
): Draft {
  const written = (marked: Draft) => notesOf(marked, layer).filter(isAt(at))
  const forcedDraft =
    forced && !written(draft).every((n) => n.marks?.forced)
      ? flagNotes(draft, layer, at, 'forced')
      : draft
  return slashed && !written(forcedDraft).every((n) => n.marks?.slash === 'rhythm')
    ? slashNotes(forcedDraft, layer, at)
    : forcedDraft
}

const isFingered = (n: PlacedNote) => n.finger !== undefined
const hasDynamic = (n: PlacedNote) => n.marks?.dynamic !== undefined
const isTrilled = (n: PlacedNote) => n.marks?.ornament === 'trill'
const inTuplet = (n: PlacedNote) => n.marks?.ratio !== undefined

const FLAG_NEEDS: Partial<Readonly<Record<NoteFlag, (n: PlacedNote) => boolean>>> = {
  dynamicEditorial: hasDynamic,
  dynamicLinked: hasDynamic,
  dynamicVoice: hasDynamic,
  fingerCautionary: isFingered,
  fingerEditorial: isFingered,
  tupletNoNumber: inTuplet,
  tupletNoBracket: inTuplet,
  trillUpper: isTrilled,
}

const takingFlag = (notes: readonly PlacedNote[], flag: NoteFlag): readonly PlacedNote[] =>
  notes.filter(FLAG_NEEDS[flag] ?? (() => true))

export const flagApplies =
  (flag: NoteFlag) =>
  (state: EditorState): boolean => {
    return takingFlag(spellNotesAcross(state), flag).length > 0
  }

export const flaggedAs =
  (flag: NoteFlag) =>
  (state: EditorState): boolean => {
    const notes = takingFlag(spellNotesAcross(state), flag)
    return notes.length > 0 && notes.every((n) => hasFlag(n.marks, flag))
  }

export const holdFermatas = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  hold: FermataHold | null,
): Draft =>
  markedWhere(draft, layer, where, 'fermataHold', hold, (n) =>
    Boolean(fermataOf(n.marks?.articulations)),
  )

export const trillNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  accidental: TrillAccidental | null,
): Draft => markedWhere(draft, layer, where, 'trillAccidental', accidental, isTrilled)

export const speedNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  speed: FinalSpeed | null,
): Draft =>
  markedWhere(draft, layer, where, 'finalSpeed', speed, (n) => n.marks?.expression !== undefined)

export const inkNotes = (draft: Draft, layer: NoteLayer, where: Where, ink: Ink | null): Draft =>
  markedWhere(draft, layer, where, 'ink', ink)

export const levelNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  level: NoteLevel | null,
): Draft => markedWhere(draft, layer, where, 'level', level)

export const lookFingers = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  look: FingerLook | null,
): Draft => markedWhere(draft, layer, where, 'fingerLook', look, isFingered)

export const delaySubstitutions = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  after: Tick | null,
): Draft =>
  markedWhere(
    draft,
    layer,
    where,
    'fingerToAfter',
    after,
    (n) => n.marks?.fingerTo !== undefined && (after === null || after < n.durationTicks),
  )

export const sizeMarks = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  size: MarkSize | null,
): Draft =>
  markedWhere(
    draft,
    layer,
    where,
    'markSize',
    size,
    (n) => n.marks?.dynamic !== undefined || n.marks?.text !== undefined,
  )
