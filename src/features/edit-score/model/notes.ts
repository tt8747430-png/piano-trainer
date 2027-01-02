import { sameValue } from '@/shared/lib'
import { cutNote } from './cut-note'
import type { PlacedNote } from '@piano/music/arrangement'
import {
  sameEnding,
  isAccidental,
  keyScale,
  LETTERS,
  midi,
  movedByInterval,
  naturalPitch,
  note,
  PIANO,
  pitchClass,
  QUARTER_SPELLING,
  pitchClassOf,
  spellInKey,
  spellScale,
  voiceOf,
  type Accidental,
  type GraceNote,
  type Key,
  type Letter,
  type Midi,
  type NoteMarks,
  type NoteVoice,
  type QuarterAccidental,
  type Microtone,
  type QuarterTone,
  type ScaleKind,
  type SpelledNote,
  type Tick,
  type Courtesy,
  type Crossing,
  beatMarks,
  DYNAMIC_MARKS,
  NOTE_VOICES,
  voiceField,
  fingeringText,
  withoutFingerMarks,
  type WrittenFinger,
  isCurve,
  sameNote,
  type NoteLyrics,
} from '@piano/music'
import {
  HAND_IDS,
  byTime,
  everyNote,
  isHandLayer,
  withEveryStaff,
  type Draft,
  type DraftBar,
  type DraftRest,
  type NoteLayer,
  barAt,
  barsOf,
  keyAt,
  totalTicks,
  layerStaff,
  playersOf,
  versesTogether,
} from '@/entities/piece'
import { isSingleStaff, staffPlace } from '@piano/music/notation'
import { canLengthenBar, fitsBarLength, insertBar, lengthenBar, removeTime } from './bars'
import { lastTimedTick, timeMovedInBars } from './bar-times'
import { roomBefore } from './insert-stop'
import { closedOver, placeOf, pushedFrom, timeMoved, withSpans, type VoicePlace } from './spans'
import { ratiosCarried, remarked, withNoteMark } from './note-marks'
import { pedalTakenOut } from './pedal-in'
import type { GraceKind, InsertReach, InsertScope, TickSpan } from './state'

interface Written {
  readonly draft: Draft
  readonly end: Tick
}

export const notesOf = (draft: Draft, layer: NoteLayer): readonly PlacedNote[] =>
  isHandLayer(layer) ? draft.hands[layer] : (draft.staves[staffPlace(layer)]?.notes ?? [])

export function withNotes(draft: Draft, layer: NoteLayer, notes: readonly PlacedNote[]): Draft {
  const sorted = [...notes].sort(byTime)
  const now = notesOf(draft, layer)
  if (sorted.length === now.length && sorted.every((n, i) => n === now[i])) return draft
  if (isHandLayer(layer)) return { ...draft, hands: { ...draft.hands, [layer]: sorted } }
  const place = staffPlace(layer)
  if (!draft.staves[place]) return draft
  return {
    ...draft,
    staves: draft.staves.map((staff, i) => (i === place ? { ...staff, notes: sorted } : staff)),
  }
}

function endedWhenStruckAgain(notes: readonly PlacedNote[]): PlacedNote[] {
  const next = new Map<string, Tick>()
  const ended = notes
    .toSorted((a, b) => b.startTick - a.startTick)
    .map((n): readonly [PlacedNote, PlacedNote] => {
      const key = `${voiceOf(n)} ${n.midi}`
      const room = (next.get(key) ?? Infinity) - n.startTick
      next.set(key, n.startTick)
      return [n, n.durationTicks > room ? { ...n, durationTicks: room } : n]
    })
  const last = new Map(ended)
  return notes.map((n) => last.get(n) ?? n)
}

export function doublesJoined(notes: readonly PlacedNote[]): PlacedNote[] {
  const joined = new Map<string, PlacedNote>()
  for (const n of notes) {
    const same = `${voiceOf(n)} ${n.startTick} ${n.midi}`
    const other = joined.get(same)
    if (!other) {
      joined.set(same, n)
      continue
    }
    const [longer, shorter] = n.durationTicks > other.durationTicks ? [n, other] : [other, n]
    const articulations = [
      ...new Set([...(longer.marks?.articulations ?? []), ...(shorter.marks?.articulations ?? [])]),
    ]
    const marks = {
      ...shorter.marks,
      ...longer.marks,
      ...(articulations.length > 0 ? { articulations } : {}),
    }
    const { finger, lyrics, courtesy } = { ...shorter, ...longer }
    joined.set(same, {
      ...longer,
      ...(finger === undefined ? {} : { finger }),
      ...(lyrics === undefined ? {} : { lyrics }),
      ...(courtesy === undefined ? {} : { courtesy }),
      ...(Object.keys(marks).length > 0 ? { marks } : {}),
    })
  }
  return endedWhenStruckAgain([...joined.values()])
}

export function withBar(draft: Draft, index: number, change: (bar: DraftBar) => DraftBar): Draft {
  const bar = barsOf(draft)[index]?.bar
  const changed = bar && change(bar)
  if (!changed || changed === bar) return draft
  return {
    ...draft,
    sections: draft.sections.map((section) => ({
      ...section,
      systems: section.systems.map((system) =>
        system.map((other) => (other === bar ? changed : other)),
      ),
    })),
  }
}

export function reaching(draft: Draft, at: Tick): Draft {
  let grown = draft
  while (at >= totalTicks(grown)) {
    const next = insertBar(grown, barsOf(grown).length - 1)
    if (next === grown) return grown
    grown = next
  }
  return grown
}

const shifted = (notes: readonly PlacedNote[], from: Tick, by: Tick): PlacedNote[] =>
  notes.map((n) => (n.startTick >= from ? { ...n, startTick: n.startTick + by } : n))

const closedTick =
  ({ from, to }: TickSpan) =>
  (tick: Tick): Tick | null =>
    tick >= to ? tick - (to - from) : tick >= from ? null : tick

const notesClosed = (notes: readonly PlacedNote[], span: TickSpan): PlacedNote[] =>
  shifted(
    clearedIn(notes, span, false).map((n) => {
      const end = n.startTick + n.durationTicks
      return n.startTick < span.from && end > span.from
        ? { ...n, durationTicks: n.durationTicks - (Math.min(end, span.to) - span.from) }
        : n
    }),
    span.to,
    span.from - span.to,
  )

const notesParted = (notes: readonly PlacedNote[], at: Tick, ticks: Tick): PlacedNote[] =>
  shifted(notes, at, ticks).map((n) =>
    n.startTick < at && n.startTick + n.durationTicks > at
      ? { ...n, durationTicks: n.durationTicks + ticks }
      : n,
  )

function roomFor(draft: Draft, pushed: readonly (PlacedNote | DraftRest)[], ticks: Tick): Draft {
  const end = Math.max(0, ...pushed.map((each) => each.startTick + each.durationTicks)) + ticks
  return pushed.length > 0 && end > totalTicks(draft) ? reaching(draft, end - 1) : draft
}

function makeRoomForPlayer(draft: Draft, layer: NoteLayer, at: Tick, ticks: Tick): Draft {
  const pushed = [
    ...HAND_IDS.flatMap((hand) => draft.hands[hand]),
    ...draft.staves.flatMap((staff) => (staff.rides ? staff.notes : [])),
    ...draft.rests.filter((rest) => playerLayers(draft)(rest) && rest.startTick >= at),
  ].filter((n) => n.startTick + n.durationTicks > at)
  const grown = roomFor(draft, pushed, ticks)
  const hands = HAND_IDS.reduce(
    (moved, hand) =>
      withNotes(
        moved,
        hand,
        (hand === layer ? shifted : notesParted)(notesOf(moved, hand), at, ticks),
      ),
    grown,
  )
  return timeMoved(
    {
      ...hands,
      staves: hands.staves.map((staff) =>
        staff.rides ? { ...staff, notes: notesParted(staff.notes, at, ticks) } : staff,
      ),
      pedal: hands.pedal.map((event) =>
        event.tick >= at ? { ...event, tick: event.tick + ticks } : event,
      ),
    },
    pushedFrom(at, ticks),
    playerLayers(draft),
  )
}

const playerLayers =
  (draft: Draft) =>
  ({ layer }: Pick<VoicePlace, 'layer'>): boolean =>
    isHandLayer(layer) || draft.staves[staffPlace(layer)]?.rides === true

function makeRoomEverywhere(draft: Draft, layer: NoteLayer, at: Tick, ticks: Tick): Draft {
  const timed = lastTimedTick(draft, at)
  const pushed = [
    ...[...everyNote(draft), ...draft.rests.filter((rest) => rest.startTick >= at)]
      .filter((n) => n.startTick + n.durationTicks > at)
      .map((n) => n.startTick + n.durationTicks),
    ...(timed === null ? [] : [timed + 1]),
    ...draft.pedal.filter((event) => event.tick >= at).map((event) => event.tick + 1),
  ]
  const end = Math.max(0, ...pushed) + ticks
  const grown = pushed.length > 0 && end > totalTicks(draft) ? reaching(draft, end - 1) : draft
  const later = pushedFrom(at, ticks)
  return timeMoved(
    {
      ...withEveryStaff(
        timeMovedInBars(grown, { chords: later, marks: later }),
        (notes, each, ossia) =>
          (each === layer && !ossia ? shifted : notesParted)(notes, at, ticks),
      ),
      pedal: grown.pedal.map((event) =>
        event.tick >= at ? { ...event, tick: event.tick + ticks } : event,
      ),
    },
    later,
  )
}

const movedVoices =
  (draft: Draft, layer: NoteLayer) =>
  (place: VoicePlace): boolean =>
    place.layer === layer &&
    (place.voice === 1 || notesOf(draft, layer).some((n) => voiceOf(n) === place.voice))

const VOICE_ONLY: InsertReach = { scope: 'voice', stop: null }

function endedBy(
  draft: Draft,
  layer: NoteLayer,
  scope: InsertScope,
  { from, to }: TickSpan,
): Draft {
  const together = scope === 'player' && isHandLayer(layer) ? playerLayers(draft) : null
  const pushed = (each: NoteLayer, ossia: boolean) =>
    scope === 'global' || (!ossia && (each === layer || together?.({ layer: each }) === true))
  return withEveryStaff(draft, (notes, each, ossia) =>
    pushed(each, ossia)
      ? notes.map((n) =>
          n.startTick >= from && n.startTick < to && n.startTick + n.durationTicks > to
            ? { ...n, durationTicks: to - n.startTick }
            : n,
        )
      : [...notes],
  )
}

export function insertionAt(
  draft: Draft,
  at: Tick,
  ticks: Tick,
  reach: InsertReach,
): { readonly reach: InsertReach; readonly ticks: Tick } {
  if (reach.scope === 'bar' && canLengthenBar(draft, at, ticks)) return { reach, ticks }
  const scope = reach.scope === 'bar' ? 'global' : reach.scope
  return { reach: { ...reach, scope }, ticks: roomBefore(reach.stop, at, ticks) }
}

export function makeRoom(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  ticks: Tick,
  asked: InsertReach = VOICE_ONLY,
): Draft {
  const {
    reach: { scope, stop },
    ticks: room,
  } = insertionAt(draft, at, ticks, asked)
  if (scope === 'bar') return lengthenBar(draft, at, ticks)
  if (stop !== null && stop > at) {
    const lost = { from: stop - room, to: stop }
    const within = { scope, stop: null }
    const kept = closeGap(
      endedBy(draft, layer, scope, { from: at, to: lost.from }),
      layer,
      lost,
      within,
    )
    return makeRoom(kept, layer, at, room, within)
  }
  if (scope === 'global') return makeRoomEverywhere(draft, layer, at, ticks)
  if (scope === 'player' && isHandLayer(layer)) return makeRoomForPlayer(draft, layer, at, ticks)
  const moves = movedVoices(draft, layer)
  const pushed = [...notesOf(draft, layer), ...draft.rests.filter((rest) => moves(placeOf(rest)))]
  const grown = roomFor(
    draft,
    pushed.filter((each) => each.startTick >= at),
    ticks,
  )
  return timeMoved(
    withNotes(grown, layer, shifted(notesOf(grown, layer), at, ticks)),
    pushedFrom(at, ticks),
    moves,
  )
}

export function closeGap(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  { scope, stop }: InsertReach = VOICE_ONLY,
): Draft {
  const { from, to } = span
  if (to <= from) return draft
  if (scope === 'bar') {
    const shorter = fitsBarLength(to - from) ? removeTime(draft, span) : draft
    return shorter === draft ? closeGap(draft, layer, span, { scope: 'global', stop }) : shorter
  }
  if (stop !== null && stop > from) {
    const within = { scope, stop: null }
    const closed = closeGap(draft, layer, span, within)
    return makeRoom(closed, layer, Math.max(from, stop - (to - from)), to - from, within)
  }
  const closing = closedOver(from, to)
  const own = () =>
    timeMoved(
      withNotes(draft, layer, notesClosed(notesOf(draft, layer), span)),
      closing,
      movedVoices(draft, layer),
    )
  if (scope === 'global')
    return timeMoved(
      {
        ...withEveryStaff(
          timeMovedInBars(draft, { chords: closedTick(span), marks: closing }),
          (notes) => notesClosed(notes, span),
        ),
        pedal: pedalTakenOut(draft.pedal, span),
      },
      closing,
    )
  if (scope !== 'player' || !isHandLayer(layer)) return own()
  const hands = HAND_IDS.reduce(
    (closed, hand) => withNotes(closed, hand, notesClosed(notesOf(closed, hand), span)),
    draft,
  )
  return timeMoved(
    {
      ...hands,
      staves: hands.staves.map((staff) =>
        staff.rides ? { ...staff, notes: notesClosed(staff.notes, span) } : staff,
      ),
      pedal: pedalTakenOut(hands.pedal, span),
    },
    closing,
    playerLayers(draft),
  )
}

export const spelledIn = (draft: Draft, key: Midi, at: Tick) => ({
  midi: key,
  spelled: spellInKey(pitchClass(key), keyAt(draft, at)),
})

export const clearedIn = (
  notes: readonly PlacedNote[],
  { from, to }: TickSpan,
  cutsHeld: boolean,
): PlacedNote[] =>
  notes.flatMap((n) => {
    if (n.startTick >= from && n.startTick < to) return []
    return cutsHeld && n.startTick < from && n.startTick + n.durationTicks > from
      ? [{ ...n, durationTicks: from - n.startTick }]
      : [n]
  })

const clearUnder = (draft: Draft, layer: NoteLayer, at: Tick, to: Tick): PlacedNote[] =>
  clearedIn(notesOf(draft, layer), { from: at, to }, !isHandLayer(layer))

function withBeatMarks(n: PlacedNote, kept: NoteMarks, own: NoteMarks | undefined): PlacedNote {
  const skipped = new Set<string>([
    ...Object.keys(own ?? {}),
    ...(own?.dynamic === undefined ? [] : DYNAMIC_MARKS),
  ])
  const added = Object.entries(kept).filter(([kind]) => !skipped.has(kind))
  return added.length === 0 ? n : { ...n, marks: { ...n.marks, ...Object.fromEntries(added) } }
}

const landsOn = (rest: DraftRest) => (n: PlacedNote) =>
  n.startTick === rest.startTick && voiceOf(n) === voiceOf(rest)

function endedInItsPlace(draft: Draft, rest: DraftRest): DraftRest[] {
  const { start, bar } = barAt(draft, rest.startTick)
  const next = notesOf(draft, rest.layer).find(
    (n) => n.startTick > rest.startTick && voiceOf(n) === voiceOf(rest),
  )
  const until = Math.min(start + bar.ticks, next?.startTick ?? Infinity)
  const durationTicks = Math.min(rest.durationTicks, until - rest.startTick)
  if (durationTicks <= 0) return []
  return [durationTicks < rest.durationTicks ? { ...rest, durationTicks } : rest]
}

function besideNotes(draft: Draft, rest: DraftRest): DraftRest[] {
  const held = notesOf(draft, rest.layer).some(
    (n) =>
      voiceOf(n) === voiceOf(rest) &&
      n.startTick < rest.startTick &&
      rest.startTick < n.startTick + n.durationTicks,
  )
  if (!held) return endedInItsPlace(draft, rest)
  const marks = beatMarks([rest.marks])
  if (!marks) return []
  return endedInItsPlace(draft, sameValue(marks, rest.marks) ? rest : { ...rest, marks })
}

function withRestMarks(draft: Draft, rest: DraftRest): Draft {
  const marks = beatMarks([rest.marks])
  const notes = notesOf(draft, rest.layer)
  const struck = notes.filter(landsOn(rest))
  const [first] = struck
  if (!marks || !first) return draft
  const marked = withBeatMarks(first, marks, beatMarks(struck.map((n) => n.marks)))
  return withNotes(
    draft,
    rest.layer,
    notes.map((n) => (n === first ? marked : n)),
  )
}

export function restsBesideNotes(draft: Draft): Draft {
  const landed = draft.rests.filter((rest) => notesOf(draft, rest.layer).some(landsOn(rest)))
  const rests = draft.rests
    .filter((rest) => !landed.includes(rest))
    .flatMap((rest) => besideNotes(draft, rest))
  const same =
    rests.length === draft.rests.length && rests.every((rest, i) => rest === draft.rests[i])
  return same ? draft : landed.reduce(withRestMarks, { ...draft, rests })
}

interface Beats {
  readonly written: readonly PlacedNote[]
  readonly rests: readonly DraftRest[]
}

function beatsKept(
  draft: Draft,
  layer: NoteLayer,
  { from, to }: TickSpan,
  under: readonly PlacedNote[],
  beats: Beats,
  voice: NoteVoice,
): Beats {
  const own = (each: PlacedNote | DraftRest) =>
    voiceOf(each) === voice && each.startTick >= from && each.startTick < to
  const ownRests = beats.rests.filter((rest) => rest.layer === layer && own(rest))
  const signs = [...under, ...ownRests]
  const starts = new Set([...signs, ...beats.written].map((each) => each.startTick))
  return [...new Set(signs.map((each) => each.startTick))].reduce<Beats>((kept, tick) => {
    const marks = beatMarks(
      signs.filter((each) => each.startTick === tick).map((each) => each.marks),
    )
    const rests = kept.rests.filter((rest) => !ownRests.includes(rest) || rest.startTick !== tick)
    if (!marks) return { ...kept, rests }
    const struck = kept.written.filter((n) => n.startTick === tick)
    const [first] = struck
    if (first) {
      const marked = withBeatMarks(first, marks, beatMarks(struck.map((n) => n.marks)))
      return { written: kept.written.map((n) => (n === first ? marked : n)), rests }
    }
    const bar = barAt(draft, tick)
    const later = [...starts].filter((start) => start > tick)
    const until = Math.min(to, bar.start + bar.bar.ticks, ...later)
    const rest = { layer, startTick: tick, durationTicks: until - tick, marks }
    return { ...kept, rests: [...rests, { ...rest, ...voiceField(voice) }] }
  }, beats)
}

export function withBeatsOf(draft: Draft, layer: NoteLayer, gone: readonly PlacedNote[]): Draft {
  const left = gone.flatMap((n, i): DraftRest[] => {
    const sameBeat = (each: PlacedNote) =>
      each.startTick === n.startTick && voiceOf(each) === voiceOf(n)
    if (gone.findIndex(sameBeat) < i) return []
    const marks = beatMarks(gone.filter(sameBeat).map((each) => each.marks))
    const { startTick, durationTicks } = n
    return marks ? [{ layer, startTick, durationTicks, marks, ...voiceField(voiceOf(n)) }] : []
  })
  return left.length === 0 ? draft : { ...draft, rests: [...draft.rests, ...left] }
}

export function writtenOver(
  draft: Draft,
  layer: NoteLayer,
  span: TickSpan,
  written: readonly PlacedNote[],
  voice?: NoteVoice,
): Draft {
  const inVoice = (each: NoteVoice) => (n: PlacedNote) => voiceOf(n) === each
  const taken = (n: PlacedNote) => voice === undefined || voiceOf(n) === voice
  const notes = notesOf(draft, layer)
  const under = notes.filter((n) => taken(n) && n.startTick >= span.from && n.startTick < span.to)
  const voices = NOTE_VOICES.filter((each) => [...under, ...written].some(inVoice(each)))
  const kept = (voices.length > 0 ? voices : [voice ?? 1]).reduce<Beats>(
    (beats, each) => {
      const others = beats.written.filter((n) => !inVoice(each)(n))
      const own = { written: beats.written.filter(inVoice(each)), rests: beats.rests }
      const next = beatsKept(draft, layer, span, under.filter(inVoice(each)), own, each)
      return { written: [...others, ...next.written], rests: next.rests }
    },
    { written, rests: draft.rests },
  )
  const next = withNotes(
    draft,
    layer,
    doublesJoined([
      ...notes.filter((n) => !taken(n)),
      ...clearedIn(notes.filter(taken), span, !isHandLayer(layer)),
      ...kept.written,
    ]),
  )
  const same = kept.rests.every((rest, i) => rest === draft.rests[i])
  return same && kept.rests.length === draft.rests.length ? next : { ...next, rests: kept.rests }
}

export function writeNotes(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  keys: readonly Midi[],
  ticks: Tick,
): Written {
  const grown = reaching(draft, at + ticks - 1)
  const end = Math.min(at + ticks, totalTicks(grown))
  const played = [...new Set(keys)]
  const lyrics = notesAt(grown, layer, at).find((n) => n.lyrics)?.lyrics
  const written: PlacedNote[] = played.map((key, place) => ({
    ...spelledIn(grown, key, at),
    startTick: at,
    durationTicks: end - at,
    ...(lyrics && place === 0 ? { lyrics } : {}),
  }))
  return { draft: writtenOver(grown, layer, { from: at, to: end }, written), end }
}

export const insertNotes = (
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  keys: readonly Midi[],
  ticks: Tick,
  reach: InsertReach = VOICE_ONLY,
): Written =>
  writeNotes(
    makeRoom(draft, layer, at, ticks, reach),
    layer,
    at,
    keys,
    insertionAt(draft, at, ticks, reach).ticks,
  )

export function writeRest(draft: Draft, layer: NoteLayer, at: Tick, ticks: Tick): Written {
  if (at >= totalTicks(draft)) return { draft, end: at }
  const end = Math.min(at + ticks, totalTicks(draft))
  return { draft: writtenOver(draft, layer, { from: at, to: end }, []), end }
}

export const notesAt = (draft: Draft, layer: NoteLayer, at: Tick): PlacedNote[] =>
  notesOf(draft, layer).filter((n) => n.startTick === at)

export function repitchNotes(
  draft: Draft,
  layer: NoteLayer,
  from: Tick,
  keys: readonly Midi[],
): (Written & { readonly at: Tick }) | null {
  const notes = notesOf(draft, layer)
  const at = notesAt(draft, layer, from).length > 0 ? from : startNear(notes, from, 1)
  const first = at === null ? undefined : notesAt(draft, layer, at)[0]
  if (at === null || !first) return null
  const { finger: _finger, courtesy: _courtesy, ...kept } = first
  const played = [...new Set(keys)]
  const written = played.map((key) => ({ ...kept, ...spelledIn(draft, key, at) }))
  const others = notes.filter((n) => n.startTick !== at)
  return {
    draft: withNotes(draft, layer, [...others, ...written]),
    end: startNear(others, at, 1) ?? at + first.durationTicks,
    at,
  }
}

export function addToChord(
  draft: Draft,
  layer: NoteLayer,
  at: Tick,
  key: Midi,
  ticks: Tick,
  spelled?: SpelledNote,
): Draft {
  const [first] = notesAt(draft, layer, at)
  if (!first) return writeNotes(draft, layer, at, [key], ticks).draft
  if (notesAt(draft, layer, at).some((n) => n.midi === key)) return draft
  const added = {
    ...spelledIn(draft, key, at),
    ...(spelled ? { spelled } : {}),
    startTick: at,
    durationTicks: first.durationTicks,
  }
  return withNotes(draft, layer, [...notesOf(draft, layer), added])
}

interface NotePlace {
  readonly at: Tick
  readonly key: Midi
}

export type Where = Tick | TickSpan | NotePlace | { readonly picked: readonly NotePlace[] }

export const isAt = (where: Where) => (n: PlacedNote) =>
  typeof where === 'number'
    ? n.startTick === where
    : 'picked' in where
      ? where.picked.some((place) => place.at === n.startTick && place.key === n.midi)
      : 'key' in where
        ? n.startTick === where.at && n.midi === where.key
        : n.startTick >= where.from && n.startTick < where.to

export function filteredNotes(
  notes: readonly PlacedNote[],
  keep: 'top' | 'bottom' | `voice${NoteVoice}`,
): { readonly picked: readonly NotePlace[] } {
  if (keep !== 'top' && keep !== 'bottom')
    return {
      picked: notes
        .filter((n) => `voice${voiceOf(n)}` === keep)
        .map((n) => ({ at: n.startTick, key: n.midi })),
    }
  const edge = keep
  const ends = new Map<Tick, Midi>()
  for (const n of notes) {
    const held = ends.get(n.startTick)
    if (held === undefined || (edge === 'top' ? n.midi > held : n.midi < held))
      ends.set(n.startTick, n.midi)
  }
  return { picked: [...ends].map(([at, key]) => ({ at, key })) }
}

function stillSinging(kept: readonly PlacedNote[], taken: readonly PlacedNote[]): PlacedNote[] {
  let notes = [...kept]
  for (const { startTick, lyrics } of taken) {
    if (!lyrics) continue
    const chord = notes.filter((n) => n.startTick === startTick)
    if (chord.length === 0) continue
    const sung = chord.reduce<NoteLyrics>((all, n) => versesTogether(all, n.lyrics), [])
    const left = lyrics.map((each, verse) => (sung[verse] ? null : each))
    if (!left.some(Boolean)) continue
    const top =
      chord.find((n) => n.lyrics) ?? chord.reduce((high, n) => (n.midi > high.midi ? n : high))
    notes = notes.map((n) => (n === top ? { ...n, lyrics: versesTogether(n.lyrics, left) } : n))
  }
  return notes
}

export const deleteNotes = (draft: Draft, layer: NoteLayer, where: Where): Draft => {
  const taken = isAt(where)
  const notes = notesOf(draft, layer)
  return notes.some(taken)
    ? withNotes(
        draft,
        layer,
        stillSinging(
          notes.filter((n) => !taken(n)),
          notes.filter(taken),
        ),
      )
    : draft
}

function changeAt(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  change: (n: PlacedNote) => PlacedNote | null,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = isAt(where)
  const changed = notes.map((n) => (taken(n) ? change(n) : n))
  if (changed.some((n) => n === null)) return draft
  return changed.every((n, i) => n === notes[i])
    ? draft
    : withNotes(
        draft,
        layer,
        changed.flatMap((n) => (n ? [n] : [])),
      )
}

function repitched(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  change: (n: PlacedNote) => PlacedNote | null,
): Draft {
  const next = changeAt(draft, layer, where, change)
  return next === draft ? draft : withNotes(next, layer, doublesJoined(notesOf(next, layer)))
}

export function setDuration(draft: Draft, layer: NoteLayer, where: Where, ticks: Tick): Draft {
  const taken = isAt(where)
  const onsets = [
    ...new Set(
      notesOf(draft, layer)
        .filter(taken)
        .map((n) => n.startTick),
    ),
  ].sort((a, b) => a - b)
  let next = draft
  for (const at of onsets) {
    const chord = notesAt(next, layer, at)
    if (chord.length === 0) continue
    const end = Math.min(at + ticks, totalTicks(next))
    const others = notesOf(next, layer).filter((n) => n.startTick !== at)
    const under = others.some((n) => n.startTick > at && n.startTick < end)
    if (!under && chord.every((n) => n.durationTicks === end - at)) continue
    const without = withNotes(next, layer, others)
    next = writtenOver(
      without,
      layer,
      { from: at, to: end },
      chord.map((n) => ({ ...n, durationTicks: end - at })),
    )
  }
  return next
}

export function lengthenNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  by: number,
  grid: Tick,
): Written {
  const notes = notesOf(draft, layer)
  const onsets = [...new Set(notes.filter(isAt(where)).map((n) => n.startTick))].sort(
    (a, b) => a - b,
  )
  const end = totalTicks(draft)
  const spans: TickSpan[] = []
  const placed: PlacedNote[] = []
  let shift = 0
  let moved = false
  for (const at of onsets) {
    const chord = notes.filter((n) => n.startTick === at)
    const own = Math.max(...chord.map((n) => n.durationTicks))
    const from = at + shift
    if (from >= end) break
    const to = Math.min(from + (own + by < grid ? own : own + by), end)
    spans.push({ from, to })
    placed.push(...chord.map((n) => ({ ...n, startTick: from, durationTicks: to - from })))
    moved ||= from !== at || chord.some((n) => n.durationTicks !== to - from)
    shift += to - from - own
  }
  const last = spans.at(-1)
  if (!moved || !last) return { draft, end: last?.to ?? 0 }
  const kept = notes.filter((n) => !onsets.includes(n.startTick))
  const written = spans.reduce(
    (next, span) =>
      writtenOver(
        next,
        layer,
        span,
        placed.filter((n) => n.startTick === span.from),
      ),
    withNotes(draft, layer, kept),
  )
  return { draft: written, end: last.to }
}

export const carriesAccidental = (notes: readonly PlacedNote[], accidental: Accidental): boolean =>
  notes.length > 0 && notes.every((n) => n.spelled.accidental === accidental && !n.marks?.quarter)

export const letterInKey = (letter: Letter, key: Key): SpelledNote =>
  spellScale(key.tonic, keyScale(key)).find((tone) => tone.note.letter === letter)?.note ??
  note(letter)

export function toggleAccidental(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  accidental: Accidental,
  turnsOn = !carriesAccidental(notesOf(draft, layer).filter(isAt(where)), accidental),
): Draft {
  const off = !turnsOn
  return changeAt(draft, layer, where, (n) => {
    const spelled = off
      ? letterInKey(n.spelled.letter, keyAt(draft, n.startTick))
      : note(n.spelled.letter, accidental)
    if (spelled.accidental === n.spelled.accidental && !n.marks?.quarter) return n
    const moved = n.midi + spelled.accidental - n.spelled.accidental
    return moved < PIANO.from || moved > PIANO.to
      ? null
      : withQuarter({ ...n, midi: midi(moved), spelled }, undefined)
  })
}

export function toggleQuarterTone(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  kind: QuarterAccidental,
  turnsOn = !carriesQuarterTone(notesOf(draft, layer).filter(isAt(where)), kind),
): Draft {
  const { accidental, quarter } = QUARTER_SPELLING[kind]
  const off = !turnsOn
  return changeAt(draft, layer, where, (n) => {
    const spelled = off
      ? letterInKey(n.spelled.letter, keyAt(draft, n.startTick))
      : note(n.spelled.letter, accidental)
    const moved = n.midi + spelled.accidental - n.spelled.accidental
    return moved < PIANO.from || moved > PIANO.to
      ? null
      : withQuarter({ ...n, midi: midi(moved), spelled }, off ? undefined : quarter)
  })
}

export const carriesQuarterTone = (
  notes: readonly PlacedNote[],
  kind: QuarterAccidental,
): boolean =>
  notes.length > 0 &&
  notes.every(
    (n) =>
      n.marks?.quarter === QUARTER_SPELLING[kind].quarter &&
      n.spelled.accidental === QUARTER_SPELLING[kind].accidental,
  )

export function toggleMicrotone(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  microtone: Microtone,
  turnsOn = !carriesMicrotone(notesOf(draft, layer).filter(isAt(where)), microtone),
): Draft {
  const off = !turnsOn
  return changeAt(draft, layer, where, (n) => {
    const spelled = off
      ? letterInKey(n.spelled.letter, keyAt(draft, n.startTick))
      : note(n.spelled.letter, 0)
    const moved = n.midi + spelled.accidental - n.spelled.accidental
    if (moved < PIANO.from || moved > PIANO.to) return null
    const { microtone: _microtone, quarter: _quarter, natural: _natural, ...rest } = n.marks ?? {}
    const marks = off ? rest : { ...rest, microtone }
    const { marks: _marks, ...plain } = n
    const next = { ...plain, midi: midi(moved), spelled }
    return Object.keys(marks).length > 0 ? { ...next, marks } : next
  })
}

export const carriesMicrotone = (notes: readonly PlacedNote[], microtone: Microtone): boolean =>
  notes.length > 0 && notes.every((n) => n.marks?.microtone === microtone)

export type NaturalSign = 1 | -1

export const carriesNaturalSign = (notes: readonly PlacedNote[], sign: NaturalSign): boolean =>
  notes.length > 0 && notes.every((n) => n.marks?.natural && n.spelled.accidental === sign)

export function toggleNaturalSign(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  sign: NaturalSign,
  turnsOn = !carriesNaturalSign(notesOf(draft, layer).filter(isAt(where)), sign),
): Draft {
  const off = !turnsOn
  return changeAt(draft, layer, where, (n) => {
    const spelled = off
      ? letterInKey(n.spelled.letter, keyAt(draft, n.startTick))
      : note(n.spelled.letter, sign)
    const moved = n.midi + spelled.accidental - n.spelled.accidental
    if (moved < PIANO.from || moved > PIANO.to) return null
    const plain = withQuarter({ ...n, midi: midi(moved), spelled }, undefined)
    return off ? plain : { ...plain, marks: { ...plain.marks, natural: true } }
  })
}

const accidentalless = (draft: Draft, n: PlacedNote): SpelledNote =>
  letterInKey(n.spelled.letter, keyAt(draft, n.startTick))

export const carriesAccidentals = (draft: Draft, notes: readonly PlacedNote[]): boolean =>
  notes.some(
    (n) =>
      n.courtesy ||
      n.marks?.quarter ||
      n.marks?.microtone ||
      n.marks?.natural ||
      accidentalless(draft, n).accidental !== n.spelled.accidental,
  )

export function removeAccidentals(draft: Draft, layer: NoteLayer, where: Where): Draft {
  return repitched(draft, layer, where, (n) => {
    const spelled = accidentalless(draft, n)
    const moved = n.midi + spelled.accidental - n.spelled.accidental
    if (moved < PIANO.from || moved > PIANO.to) return null
    const { courtesy: _courtesy, ...plain } = n
    return withQuarter({ ...plain, midi: midi(moved), spelled }, undefined)
  })
}

const withQuarter = (n: PlacedNote, quarter: QuarterTone | undefined): PlacedNote =>
  remarked(n, (marks) => {
    delete marks.microtone
    delete marks.natural
    if (quarter) marks.quarter = quarter
    else delete marks.quarter
  })

export const shiftNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  semitones: number,
  steps?: number,
): Draft =>
  repitched(draft, layer, where, (n) => {
    const moved = n.midi + semitones
    if (moved < PIANO.from || moved > PIANO.to) return null
    return steps === undefined
      ? {
          ...n,
          ...(semitones % 12 === 0
            ? { midi: midi(moved) }
            : spelledIn(draft, midi(moved), n.startTick)),
        }
      : { ...n, midi: midi(moved), spelled: movedByInterval(n.spelled, { steps, semitones }) }
  })

function keyStep(key: Key, from: Midi, direction: 1 | -1): Midi {
  const inKey = new Set(spellScale(key.tonic, keyScale(key)).map((tone) => pitchClassOf(tone.note)))
  for (let m = from + direction; m >= PIANO.from && m <= PIANO.to; m += direction)
    if (inKey.has(pitchClass(m))) return midi(m)
  return from
}

export function steppedKey(key: Key, from: Midi, steps: number): Midi {
  let moved = from
  for (let i = 0; i < Math.abs(steps); i++) moved = keyStep(key, moved, steps > 0 ? 1 : -1)
  return moved
}

export interface AddedInterval {
  readonly steps: number
  readonly semitones?: number
}

export type IntervalBase = 'top' | 'bottom'

export function addIntervals(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  intervals: readonly AddedInterval[],
  base?: IntervalBase,
): Draft {
  const taken = notesOf(draft, layer).filter(isAt(where))
  const starts = [...new Set(taken.map((n) => n.startTick))]
  return starts.reduce((next, at) => {
    const chord = taken.filter((n) => n.startTick === at).sort((a, b) => a.midi - b.midi)
    const [lowest] = chord
    const highest = chord.at(-1)
    if (!lowest || !highest) return next
    return intervals.reduce((filled, { steps, semitones }) => {
      const from = (base ?? (steps > 0 ? 'top' : 'bottom')) === 'top' ? highest : lowest
      if (semitones === undefined)
        return addToChord(filled, layer, at, steppedKey(keyAt(draft, at), from.midi, steps), 0)
      const key = from.midi + semitones
      if (key < PIANO.from || key > PIANO.to) return filled
      const spelled = movedByInterval(from.spelled, { steps, semitones })
      return addToChord(filled, layer, at, midi(key), 0, spelled)
    }, next)
  }, draft)
}

export const stepNotes = (draft: Draft, layer: NoteLayer, where: Where, steps: number): Draft =>
  repitched(draft, layer, where, (n) => {
    const moved = steppedKey(keyAt(draft, n.startTick), n.midi, steps)
    return moved === n.midi ? n : { ...n, ...spelledIn(draft, moved, n.startTick) }
  })

export const writtenStep = (n: PlacedNote): number =>
  (Math.floor((n.midi - n.spelled.accidental) / 12) - 1) * 7 + LETTERS.indexOf(n.spelled.letter)

export function invertNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const taken = notesOf(draft, layer).filter(isAt(where))
  const first = Math.min(...taken.map((n) => n.startTick))
  const pivot = taken
    .filter((n) => n.startTick === first)
    .reduce<PlacedNote | undefined>((low, n) => (low && low.midi <= n.midi ? low : n), undefined)
  if (!pivot) return draft
  const at = writtenStep(pivot)
  return repitched(draft, layer, where, (n) => {
    const moved = steppedKey(keyAt(draft, n.startTick), pivot.midi, at - writtenStep(n))
    return moved === n.midi ? n : { ...n, ...spelledIn(draft, moved, n.startTick) }
  })
}

const onThePiano = (key: number): Midi =>
  midi(key > PIANO.to ? key - 12 : key < PIANO.from ? key + 12 : key)

export interface ScaleOf {
  readonly root: SpelledNote
  readonly kind: ScaleKind
}

export function mapScaleNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  from: ScaleOf,
  to: ScaleOf,
): Draft {
  const fromTones = spellScale(from.root, from.kind)
  const toTones = spellScale(to.root, to.kind)
  const fromRoot = pitchClassOf(from.root)
  const lift = ((pitchClassOf(to.root) - fromRoot + 18) % 12) - 6
  return repitched(draft, layer, where, (n) => {
    const above = pitchClass(n.midi - fromRoot)
    const degree = fromTones.findIndex((tone) => tone.semitones % 12 === above)
    const target = toTones[degree]
    if (degree < 0 || target === undefined) {
      const moved = onThePiano(n.midi + lift)
      return moved === n.midi ? n : { ...n, ...spelledIn(draft, moved, n.startTick) }
    }
    const moved = onThePiano(n.midi - above + lift + target.semitones)
    return moved === n.midi && sameNote(n.spelled, target.note)
      ? n
      : { ...n, midi: moved, spelled: target.note }
  })
}

export interface PitchMap {
  readonly from: SpelledNote
  readonly to: SpelledNote
}

export function mapPitchNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  maps: readonly PitchMap[],
): Draft {
  return repitched(draft, layer, where, (n) => {
    const map = maps.find((each) => pitchClassOf(each.from) === pitchClass(n.midi))
    if (!map) return n
    const lift = ((pitchClassOf(map.to) - pitchClass(n.midi) + 18) % 12) - 6
    const moved = onThePiano(n.midi + lift)
    return moved === n.midi && sameNote(n.spelled, map.to)
      ? n
      : { ...n, midi: moved, spelled: map.to }
  })
}

function keyClasses(key: Key): ReadonlySet<number> {
  return new Set(spellScale(key.tonic, keyScale(key)).map((tone) => tone.pitchClass))
}

export function notesIntoKey(draft: Draft, layer: NoteLayer, where: Where): Draft {
  return repitched(draft, layer, where, (n) => {
    const inKey = keyClasses(keyAt(draft, n.startTick))
    if (inKey.has(pitchClass(n.midi))) {
      const own = spelledIn(draft, n.midi, n.startTick).spelled
      return sameNote(own, n.spelled) ? n : { ...n, spelled: own }
    }
    const moved = [n.midi - 1, n.midi + 1].find((each) => inKey.has(pitchClass(midi(each))))
    return moved === undefined ? n : { ...n, ...spelledIn(draft, midi(moved), n.startTick) }
  })
}

export function retrogradeNotes(draft: Draft, layer: NoteLayer, where: Where): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (taken.length < 2) return draft
  const start = Math.min(...taken.map((n) => n.startTick))
  const end = Math.max(...taken.map((n) => n.startTick + n.durationTicks))
  const moved = new Map(
    taken.map((n) => [n, { ...n, startTick: start + end - (n.startTick + n.durationTicks) }]),
  )
  const mirrored = (tick: Tick) => {
    const held = taken.find((n) => n.startTick === tick)
    return held ? start + end - (held.startTick + held.durationTicks) : null
  }
  const spans = draft.spans.map((span) => {
    if (span.layer !== layer || span.ossia || span.from < start || span.to >= end) return span
    const from = mirrored(span.to)
    const to = mirrored(span.from)
    return from === null || to === null || from >= to ? span : { ...span, from, to }
  })
  return withSpans(
    withNotes(draft, layer, doublesJoined(ratiosCarried(draft.meter, notes, moved))),
    spans,
  )
}

export const rotatable = (notes: readonly PlacedNote[]): boolean =>
  new Set(notes.map((n) => n.startTick)).size > 1

export function rotateNotes(draft: Draft, layer: NoteLayer, where: Where, by: 1 | -1): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  if (!rotatable(taken)) return draft
  const onsets = [...new Set(taken.map((n) => n.startTick))].sort((a, b) => a - b)
  const at = (tick: Tick) => taken.filter((n) => n.startTick === tick)
  const rotated = onsets.flatMap((tick, i) => {
    const [first] = at(tick)
    if (!first) return []
    const { finger: _finger, courtesy: _courtesy, ...frame } = first
    return at(onsets[(i + by + onsets.length) % onsets.length] ?? tick).map((source) => ({
      ...frame,
      midi: source.midi,
      spelled: source.spelled,
    }))
  })
  const chosen = new Set(taken)
  return withNotes(draft, layer, [...notes.filter((n) => !chosen.has(n)), ...rotated])
}

export function onsetBefore(draft: Draft, layer: NoteLayer, at: Tick): Tick | null {
  const before = notesOf(draft, layer).filter((n) => n.startTick < at)
  return before.length === 0 ? null : Math.max(...before.map((n) => n.startTick))
}

export const backFrom = (draft: Draft, layer: NoteLayer, at: Tick): Tick | null =>
  notesAt(draft, layer, at).length > 0 ? at : onsetBefore(draft, layer, at)

const withGrace = (n: PlacedNote, grace: readonly GraceNote[]): PlacedNote =>
  withNoteMark(n, 'grace', grace.length > 0 ? grace : null)

const ofKind = (grace: GraceNote, kind: GraceKind): GraceNote => {
  const { appoggiatura: _kind, ...note } = grace
  return kind === 'appoggiatura' ? { ...note, appoggiatura: true } : note
}

const isKind = (grace: readonly GraceNote[] | undefined, kind: GraceKind): boolean =>
  grace !== undefined &&
  grace.length > 0 &&
  grace.every((g) => (g.appoggiatura === true) === (kind === 'appoggiatura'))

function slursOnGraces(draft: Draft, layer: NoteLayer): Draft {
  const lost = (span: Draft['spans'][number]) =>
    isCurve(span) &&
    span.layer === layer &&
    span.grace !== undefined &&
    !notesOf(draft, layer).some(
      (n) => n.startTick === span.from && n.marks?.grace?.[span.grace ?? 0] !== undefined,
    )
  return draft.spans.some(lost)
    ? { ...draft, spans: draft.spans.filter((span) => !lost(span)) }
    : draft
}

export function graceNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  kind: GraceKind,
): { readonly draft: Draft; readonly on: boolean } {
  const taken = notesOf(draft, layer).filter(isAt(where))
  const off = taken.length > 0 && taken.every((n) => isKind(n.marks?.grace, kind))
  const chordOf = (n: PlacedNote) => `${voiceOf(n)} ${n.startTick}`
  const tops = new Map<string, PlacedNote>()
  for (const n of taken) {
    const top = tops.get(chordOf(n))
    if (!top || n.midi > top.midi) tops.set(chordOf(n), n)
  }
  const next = changeAt(draft, layer, where, (n) => {
    if (off) return withGrace(n, [])
    const grace = n.marks?.grace
    if (grace && grace.length > 0)
      return withGrace(
        n,
        grace.map((g) => ofKind(g, kind)),
      )
    const top = tops.get(chordOf(n)) ?? n
    const above = steppedKey(keyAt(draft, n.startTick), top.midi, 1)
    return withGrace(n, [ofKind(spelledIn(draft, above, n.startTick), kind)])
  })
  return { draft: slursOnGraces(next, layer), on: !off && taken.length > 0 }
}

export type GraceEdit = (grace: GraceNote, at: Tick) => GraceNote | null

export const editGraces = (draft: Draft, layer: NoteLayer, where: Where, edit: GraceEdit): Draft =>
  slursOnGraces(
    changeAt(draft, layer, where, (n) => {
      const grace = n.marks?.grace
      if (!grace) return n
      const edited = grace.flatMap((g) => {
        const next = edit(g, n.startTick)
        if (next === null) return []
        return [g.appoggiatura ? { ...next, appoggiatura: true as const } : next]
      })
      return withGrace(n, edited)
    }),
    layer,
  )

function respelt(spelled: SpelledNote, direction: -1 | 1): SpelledNote {
  const letter = LETTERS[(LETTERS.indexOf(spelled.letter) + direction + 7) % 7] ?? spelled.letter
  const above = pitchClass(pitchClassOf(spelled) - naturalPitch(letter))
  const accidental = above > 6 ? above - 12 : above
  return Math.abs(accidental) <= 2 && isAccidental(accidental) ? note(letter, accidental) : spelled
}

export const GRACE_EDITS = {
  step:
    (draft: Draft, steps: number): GraceEdit =>
    (g, at) =>
      spelledIn(draft, steppedKey(keyAt(draft, at), g.midi, steps), at),
  shift:
    (draft: Draft, semitones: number): GraceEdit =>
    (g, at) => {
      const moved = g.midi + semitones
      return moved < PIANO.from || moved > PIANO.to ? g : spelledIn(draft, midi(moved), at)
    },
  key:
    (draft: Draft, key: Midi): GraceEdit =>
    (_g, at) =>
      spelledIn(draft, key, at),
  respell:
    (direction: -1 | 1): GraceEdit =>
    (g) => ({ ...g, spelled: respelt(g.spelled, direction) }),
  accidental:
    (draft: Draft, accidental: Accidental): GraceEdit =>
    (g, at) => {
      const spelled =
        g.spelled.accidental === accidental
          ? letterInKey(g.spelled.letter, keyAt(draft, at))
          : note(g.spelled.letter, accidental)
      const moved = g.midi + spelled.accidental - g.spelled.accidental
      return moved < PIANO.from || moved > PIANO.to ? g : { midi: midi(moved), spelled }
    },
  delete: (): GraceEdit => () => null,
}

export const respellNotes = (
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  direction: -1 | 1,
): Draft => changeAt(draft, layer, where, (n) => ({ ...n, spelled: respelt(n.spelled, direction) }))

export const carriesCourtesy = (notes: readonly PlacedNote[], look: Courtesy = true): boolean =>
  notes.length > 0 && notes.every((n) => n.courtesy === look)

export function courtesyNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  look: Courtesy = true,
  turnsOn = !carriesCourtesy(notesOf(draft, layer).filter(isAt(where)), look),
): Draft {
  return changeAt(draft, layer, where, (n) => {
    if (turnsOn) {
      const { uncautioned: _suppressed, ...marks } = n.marks ?? {}
      const { marks: _marks, ...bare } = n
      return { ...bare, courtesy: look, ...(Object.keys(marks).length > 0 ? { marks } : {}) }
    }
    const { courtesy: _bracketed, ...plain } = n
    return plain
  })
}

export type AnswerPart = 'notes' | 'lyrics'

const answers = (n: PlacedNote, part: AnswerPart): boolean =>
  (n.marks?.answers ?? []).includes(part)

const answering = (notes: readonly PlacedNote[], part: AnswerPart): readonly PlacedNote[] =>
  part === 'notes' ? notes : notes.filter((n) => (n.lyrics ?? []).some(Boolean))

export function answerTurnsOn(notes: readonly PlacedNote[], part: AnswerPart): boolean | null {
  const chosen = answering(notes, part)
  return chosen.length === 0 ? null : !chosen.every((n) => answers(n, part))
}

export function answerNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  part: AnswerPart,
  turnsOn?: boolean,
): Draft {
  const notes = notesOf(draft, layer)
  const taken = notes.filter(isAt(where))
  const on = turnsOn ?? answerTurnsOn(taken, part)
  const chosen = answering(taken, part)
  if (on === null || chosen.length === 0) return draft
  const events = new Set(chosen.map((n) => `${n.startTick} ${n.voice ?? 1}`))
  return withNotes(
    draft,
    layer,
    notes.map((n) =>
      events.has(`${n.startTick} ${n.voice ?? 1}`) && answers(n, part) !== on
        ? remarked(n, (marks) => {
            const kept = (marks.answers ?? []).filter((kind) => kind !== part)
            const next = on ? [...kept, part] : kept
            if (next.length > 0) marks.answers = next
            else delete marks.answers
          })
        : n,
    ),
  )
}

export function changedHand(n: PlacedNote, from: NoteLayer, to: NoteLayer): PlacedNote {
  if (n.cross === undefined || from === to) return n
  const { cross, ...home } = n
  return isHandLayer(from) && isHandLayer(to)
    ? { ...home, cross: cross === 'above' ? 'below' : 'above' }
    : home
}

export function crossNotes(draft: Draft, layer: NoteLayer, where: Where, to: Crossing): Draft {
  const staff = layerStaff(layer)
  const owner = playersOf(draft)
    .flatMap((player) => player.instruments)
    .find((each) => each.staves.includes(staff))
  const own = owner?.staves.filter(
    (each) => !isSingleStaff(each) || !draft.staves[staffPlace(each)]?.extra,
  )
  const at = own?.indexOf(staff) ?? -1
  const target = at < 0 ? undefined : own?.[at + (to === 'below' ? 1 : -1)]
  return changeAt(draft, layer, where, (n) => {
    if (n.cross !== undefined && n.cross !== to) {
      const { cross: _crossed, ...home } = n
      return home
    }
    return n.cross !== undefined || target === undefined ? n : { ...n, cross: to }
  })
}

export function startNear(
  notes: readonly PlacedNote[],
  tick: Tick,
  direction: -1 | 1,
): Tick | null {
  const next =
    direction > 0
      ? notes.find((n) => n.startTick > tick)
      : notes.findLast((n) => n.startTick < tick)
  return next?.startTick ?? null
}

export const fingeredNotes = (draft: Draft, layer: NoteLayer, where: Where): PlacedNote[] =>
  notesOf(draft, layer)
    .filter(isAt(where))
    .toSorted((a, b) => a.midi - b.midi)

export function setFingers(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  fingers: readonly WrittenFinger[],
): Draft {
  const fingered = fingeredNotes(draft, layer, where)
  return changeAt(draft, layer, where, (n) => {
    const written = fingers[fingered.indexOf(n)]
    const { finger: old, marks = {}, ...rest } = n
    const was = old === undefined ? '' : fingeringText(old, marks)
    if (was === (written ? fingeringText(written.finger, written.marks) : '')) return n
    const kept = {
      ...withoutFingerMarks(marks),
      ...written?.marks,
      ...(written && marks.fingerLook && { fingerLook: marks.fingerLook }),
      ...(written?.marks.fingerTo && marks.fingerToAfter && { fingerToAfter: marks.fingerToAfter }),
    }
    const noted = Object.keys(kept).length > 0 ? { ...rest, marks: kept } : rest
    return written ? { ...noted, finger: written.finger } : noted
  })
}

const noteAt = (n: PlacedNote, at: Tick): string => `${voiceOf(n)} ${n.midi} ${at}`

function tiesOf(draft: Draft, layer: NoteLayer, span: Tick | TickSpan) {
  const notes = notesOf(draft, layer)
  const struck = new Map(notes.map((n) => [noteAt(n, n.startTick), n]))
  const endings = laterEndings(draft)
  return notes.filter(isAt(span)).map((note) => {
    const end = note.startTick + note.durationTicks
    return {
      note,
      next: struck.get(noteAt(note, end)),
      carried: (endings.get(end) ?? []).flatMap((start) => {
        const held = struck.get(noteAt(note, start))
        return held && !held.marks?.tieIn ? [held] : []
      }),
    }
  })
}

export function tieNotes(draft: Draft, layer: NoteLayer, span: Tick | TickSpan): Draft {
  const ties = tiesOf(draft, layer, span).filter(({ next, carried }) => next || carried.length > 0)
  if (ties.length === 0) return draft
  const changed = new Map<PlacedNote, PlacedNote>()
  const gone = new Map<PlacedNote, PlacedNote>()
  const now = (n: PlacedNote) => changed.get(n) ?? n
  for (const { note: n, next, carried } of ties.toSorted(
    (a, b) => b.note.startTick - a.note.startTick,
  )) {
    for (const held of carried) changed.set(held, withNoteMark(now(held), 'tieIn', true))
    if (!next) continue
    gone.set(next, now(next))
    changed.set(n, absorbed(now(n), now(next)))
  }
  const notes = notesOf(draft, layer)
    .filter((n) => !gone.has(n))
    .map(now)
  return withBeatsOf(withNotes(draft, layer, notes), layer, [...gone.values()])
}

function absorbed(first: PlacedNote, second: PlacedNote): PlacedNote {
  const held = remarked(first, (marks) => {
    const after = second.marks
    if (!after) return
    if (after.ratio && !marks.ratio) marks.ratio = after.ratio
  })
  const lyrics = first.lyrics ?? second.lyrics
  const finger = first.finger ?? second.finger
  return {
    ...held,
    durationTicks: first.durationTicks + second.durationTicks,
    ...(lyrics === undefined ? {} : { lyrics }),
    ...(finger === undefined ? {} : { finger }),
  }
}

function laterEndings(draft: Draft): ReadonlyMap<Tick, readonly Tick[]> {
  const bars = barsOf(draft)
  const later = new Map<Tick, readonly Tick[]>()
  bars.forEach(({ start, bar }, first) => {
    if (bar.ending === undefined || bars[first - 1]?.bar.ending !== undefined) return
    const starts: Tick[] = []
    for (let index = first + 1; bars[index]?.bar.ending !== undefined; index += 1) {
      const placed = bars[index]
      if (placed && !sameEnding(placed.bar, bars[index - 1]?.bar)) starts.push(placed.start)
    }
    later.set(start, starts)
  })
  return later
}

const notesEndingAt = (draft: Draft, layer: NoteLayer, at: Tick): PlacedNote[] =>
  notesOf(draft, layer).filter((n) => n.startTick + n.durationTicks === at)

export function tieOn(draft: Draft, layer: NoteLayer, at: Tick, ticks: Tick): Written {
  const held = notesEndingAt(draft, layer, at)
  if (held.length === 0 || at >= totalTicks(draft)) return { draft, end: at }
  const end = Math.min(at + ticks, totalTicks(draft))
  const notes = clearUnder(draft, layer, at, end).map((n) =>
    held.includes(n) ? { ...n, durationTicks: end - n.startTick } : n,
  )
  const gone = notesOf(draft, layer).filter((n) => n.startTick >= at && n.startTick < end)
  return { draft: withBeatsOf(withNotes(draft, layer, notes), layer, gone), end }
}

export const canTie = (draft: Draft, layer: NoteLayer, span: Tick | TickSpan): boolean =>
  tiesOf(draft, layer, span).some(({ next, carried }) => next || carried.length > 0) ||
  (typeof span === 'number' &&
    notesEndingAt(draft, layer, span).length > 0 &&
    span < totalTicks(draft))

export const canSplit = (notes: readonly PlacedNote[], ticks: Tick): boolean =>
  ticks > 0 && notes.some((n) => n.durationTicks > ticks)

export function splitNotes(
  draft: Draft,
  layer: NoteLayer,
  where: Where,
  ticks: Tick,
  every: boolean,
): Draft {
  if (ticks <= 0) return draft
  const chosen = new Set(notesOf(draft, layer).filter(isAt(where)))
  const pieces = (n: PlacedNote): PlacedNote[] => {
    const [first, rest] = cutNote(n, n.startTick + ticks)
    return first && rest ? [first, ...(every ? pieces(rest) : [rest])] : [n]
  }
  return withNotes(
    draft,
    layer,
    notesOf(draft, layer).flatMap((n) => (chosen.has(n) ? pieces(n) : [n])),
  )
}

export type NextNoteFit = 'extend' | 'shorten'

function nextStarts(notes: readonly PlacedNote[]): ReadonlyMap<PlacedNote, Tick> {
  const next = new Map<PlacedNote, Tick>()
  const soonest = new Map<NoteVoice, { readonly at: Tick; readonly after: Tick | null }>()
  for (const n of notes.toSorted((a, b) => b.startTick - a.startTick)) {
    const voice = voiceOf(n)
    const last = soonest.get(voice)
    const after = !last ? null : last.at > n.startTick ? last.at : last.after
    soonest.set(voice, { at: n.startTick, after })
    if (after !== null) next.set(n, after)
  }
  return next
}

function metEnd(draft: Draft, next: Tick | null, n: PlacedNote, fit: NextNoteFit): Tick {
  const end = n.startTick + n.durationTicks
  if (fit === 'shorten') return next !== null && next < end ? next : end
  if (next !== null) return Math.max(next, end)
  const last = barAt(draft, end - 1)
  return Math.max(last.start + last.bar.ticks, end)
}

export const canMeetNext = (
  draft: Draft,
  layer: NoteLayer,
  chosen: readonly PlacedNote[],
  fit: NextNoteFit,
): boolean => {
  const next = nextStarts(notesOf(draft, layer))
  return chosen.some(
    (n) => metEnd(draft, next.get(n) ?? null, n, fit) !== n.startTick + n.durationTicks,
  )
}

export function meetNext(draft: Draft, layer: NoteLayer, where: Where, fit: NextNoteFit): Draft {
  const notes = notesOf(draft, layer)
  const taken = isAt(where)
  const next = nextStarts(notes)
  return withNotes(
    draft,
    layer,
    notes.map((n) =>
      taken(n)
        ? { ...n, durationTicks: metEnd(draft, next.get(n) ?? null, n, fit) - n.startTick }
        : n,
    ),
  )
}
