import { drawnAs, isBareRest } from './drawn'
import { writtenBar, type BarBeats } from './beats'
import {
  type OtherVoice,
  clefsInForce,
  HOME_CLEF,
  type Clef,
  type ClefsInForce,
  barMarksOf,
  type BarMarks,
  beatsToTicks,
  opensOnPickup,
  rehearsalTexts,
  midi,
  NOTE_VOICES,
  voiceField,
  voiceOf,
  voiceStem,
  transposedKey,
  transposeNote,
  writtenOctave,
  writtenShift,
  type NoteLyrics,
  type NoteMarks,
  keyInForce,
  type Meter,
  type PedalEvent,
  endPartOf,
  isCurve,
  endStaffOf,
  samePart,
  tiedPitches,
  type PartPlace,
  type PlacedSpan,
  type RestMarks,
  type Tick,
  type Accidental,
  isAtTheEnd,
  beatMarks,
  pedalsHeldAt,
  fingerMarksOf,
} from '@piano/music'
import {
  gracesFirst,
  printedAccidentals,
  soundingGraces,
  keyChanges,
  type KeyFrom,
} from './accidentals'
import {
  spellRests,
  spellSpan,
  voiceGrid,
  type Span,
  type VoiceGrid,
  syncopatesBar,
} from './rhythm'
import {
  type BeatMarks,
  type Condensed,
  type LaterFinger,
  type Measure,
  type Syncopations,
  type NotesEvent,
  type RestEvent,
  type ScoreEvent,
  type Score,
  type ScoreSpan,
  type NotationLayout,
  type ScoreVoice,
  type SingleStaff,
  type StaffId,
  type StaffVoices,
  type TimedMusic,
  type TimedNote,
  type WrittenNote,
  clefOf,
  isSingleStaff,
  stavesInOrder,
  singleStaff,
  staffPlace,
  WHOLE_SCORE,
  type VoiceStems,
  crossedStaff,
  isStaffId,
} from './types'
import { condensedMusic } from './condense'
import { cuedMusic, cueLabels, restingCues } from './cues'
import { extraShownIn, presentStaves } from './extra-staves'
import { barAt, dividedStaves, switchedMusic } from './instrument-changes'
import { suspensionsOf } from './suspensions'
import { separateVoices, type BarChord, type BarNote, type VoiceChords } from './voices'
import { lastUsed } from './last-used'
import { musicMoved } from './music-moved'

interface Bar {
  readonly start: Tick
  readonly ticks: Tick
  readonly from: Tick
  readonly beats: BarBeats
  readonly meter: Meter
  readonly syncopations: Syncopations
  readonly lines: readonly Tick[]
}

interface KeyedBar extends Bar {
  readonly keys: readonly KeyFrom[]
}

interface Draft extends Omit<WrittenNote, 'accidental'> {
  readonly continued: boolean
}
interface DraftEvent extends Omit<NotesEvent, 'notes'> {
  readonly notes: readonly Draft[]
}
interface DraftVoice {
  readonly events: readonly (DraftEvent | RestEvent)[]
  readonly stem: ScoreVoice['stem']
  readonly voice?: ScoreVoice['voice']
}

export const staffOf = ({ hand, staff }: Pick<TimedNote, 'hand' | 'staff'>): StaffId =>
  hand === 'staff' ? singleStaff(staff ?? 0) : hand === 'lh' ? 'bass' : 'treble'

const heldKey = (staff: StaffId, key: number) => `${staff} ${key}`

function laterFinger({ finger, marks, startTick, durationTicks }: TimedNote): {
  readonly fingerLater?: Required<LaterFinger>
} {
  const { fingerTo: to, fingerToAfter: after } = marks ?? {}
  return finger && to && after && after < durationTicks
    ? { fingerLater: { to, at: startTick + after } }
    : {}
}

const isWithin = (tick: Tick, span: { readonly from: Tick; readonly to: Tick }) =>
  tick >= span.from && tick < span.to

function barChords(
  notes: readonly TimedNote[],
  bar: Bar,
  tiedOn: ReadonlySet<string>,
  echoed: ReadonlySet<NoteLyrics>,
): ReadonlyMap<StaffId, BarChord[]> {
  const opens = bar.start + bar.from
  const end = bar.start + bar.ticks
  const groups = new Map<string, { staff: StaffId; chord: BarChord }>()
  for (const n of notes) {
    const noteEnd = n.startTick + n.durationTicks
    if (n.startTick >= end || noteEnd <= opens) continue
    const start = Math.max(n.startTick, opens) - bar.start
    const stop = Math.min(noteEnd, end) - bar.start
    const staff = staffOf(n)
    const tiedFrom = n.startTick < opens && tiedOn.has(heldKey(staff, n.midi))
    const written: BarNote = {
      midi: n.midi,
      spelled: n.spelled,
      tiedFrom,
      tiedTo: noteEnd > end,
      start: n.startTick,
      ...(n.finger ? { finger: n.finger } : {}),
      ...laterFinger(n),
      ...(n.cross ? { cross: n.cross } : {}),
      ...(n.courtesy ? { courtesy: n.courtesy } : {}),
      ...(n.role ? { role: n.role } : {}),
      ...(n.marks ? { marks: n.marks } : {}),
      ...(n.lyrics && !(n.hand !== 'staff' && echoed.has(n.lyrics)) ? { lyrics: n.lyrics } : {}),
    }
    const id = `${staff} ${start} ${stop} ${n.voice ?? 1}`
    const group = groups.get(id)
    if (!group) {
      groups.set(id, {
        staff,
        chord: { start, end: stop, notes: [written], ...(n.voice ? { voice: n.voice } : {}) },
      })
    } else if (!group.chord.notes.some((other) => other.midi === n.midi)) {
      group.chord = {
        ...group.chord,
        notes: [...group.chord.notes, written].sort((a, b) => a.midi - b.midi),
      }
    }
  }
  const staves = new Map<StaffId, BarChord[]>()
  for (const { staff, chord } of groups.values())
    staves.set(staff, [...(staves.get(staff) ?? []), chord])
  return staves
}

function inTuplet(grid: VoiceGrid, bar: Bar, tick: Tick): { tupletAt?: Tick } {
  const tuplet = grid.tupletAt(tick)
  return tuplet ? { tupletAt: bar.start + tuplet.start } : {}
}

const isHidden = ({ marks }: RestMarks) => marks.hidden?.includes('rest') ?? false

const hides = (rest: RestMarks, tick: Tick) => isHidden(rest) && covers(rest, tick)

const covers = ({ startTick, durationTicks }: RestMarks, tick: Tick) =>
  startTick <= tick && tick < startTick + durationTicks

interface MarkedRests {
  readonly own: readonly RestMarks[]
  readonly silent: readonly BeatMarks[]
}

const NO_MARKED_RESTS: MarkedRests = { own: [], silent: [] }

const signsOfSilent = (rests: readonly RestMarks[]): BeatMarks[] =>
  rests.flatMap((rest) => {
    const { articulations } = rest.marks
    const marks = { ...beatMarks([rest.marks]), ...(articulations ? { articulations } : {}) }
    return Object.keys(marks).length > 0
      ? [{ tick: rest.startTick, marks, voice: voiceOf(rest) }]
      : []
  })

function rests(
  span: Span,
  bar: Bar,
  grid: VoiceGrid,
  hidden: boolean,
  { own: marked, silent }: MarkedRests = NO_MARKED_RESTS,
): RestEvent[] {
  const cuts = marked
    .flatMap((rest) => [
      rest.startTick,
      ...(isHidden(rest) ? [rest.startTick + rest.durationTicks] : []),
    ])
    .concat(silent.map(({ tick }) => tick))
    .map((tick) => tick - bar.start)
    .concat(bar.lines)
    .filter((tick) => tick > span.start && tick < span.end)
  const edges = [...new Set([span.start, ...cuts, span.end])].sort((a, b) => a - b)
  return edges.slice(1).flatMap((end, i) =>
    spellRests(
      { start: edges[i] ?? span.start, end },
      { meter: bar.meter, bar: bar.beats, grid },
    ).map((piece): RestEvent => {
      const tick = bar.start + piece.tick
      const marks = marked.find((rest) => rest.startTick === tick)?.marks
      const within = silent.filter((each) => each.tick === tick)
      return {
        kind: 'rest',
        tick,
        duration: piece.duration,
        ...inTuplet(grid, bar, piece.tick),
        hidden: hidden || marked.some((rest) => hides(rest, tick)),
        ...(marks ? { marks } : {}),
        ...(within.length > 0 ? { within } : {}),
      }
    }),
  )
}

const LOOK_KEYS = ['head', 'ink', 'stem', 'cue', 'slash', 'noHead', 'tieSide', 'tieDashed'] as const

function pieceMarks(notes: readonly BarNote[], first: boolean, last: boolean): NoteMarks | null {
  const marks: { -readonly [K in keyof NoteMarks]: NoteMarks[K] } = {}
  for (const n of notes) {
    if (!n.marks) continue
    const { octave, bracket, articulations, glissando, hidden, answers, offset, ...rest } = n.marks
    const ends = last && !n.tiedTo
    if (octave) marks.octave ??= octave
    if (bracket) marks.bracket ??= bracket
    if (first && !n.tiedFrom) {
      const had = new Map(Object.entries(marks))
      for (const [key, value] of Object.entries(rest)) {
        if (had.get(key) === undefined) Object.assign(marks, { [key]: value })
      }
      const here = articulations?.filter((each) => ends || !isAtTheEnd(each)) ?? []
      if (here.length > 0)
        marks.articulations = [...new Set([...(marks.articulations ?? []), ...here])]
      if (glissando && ends) marks.glissando ??= glissando
    } else
      for (const key of LOOK_KEYS)
        if (marks[key] === undefined && rest[key] !== undefined)
          Object.assign(marks, { [key]: rest[key] })
    if (hidden) marks.hidden = [...new Set([...(marks.hidden ?? []), ...hidden])]
    if (answers) marks.answers = [...new Set([...(marks.answers ?? []), ...answers])]
    if (offset) marks.offset = { ...offset, ...marks.offset }
  }
  return Object.keys(marks).length > 0 ? marks : null
}

function endedBy(notes: readonly BarNote[], first: boolean): NotesEvent['ends'] | null {
  const held = notes.find(
    (n) =>
      (!first || n.tiedFrom) &&
      !n.tiedTo &&
      (n.marks?.glissando !== undefined || n.marks?.articulations?.some(isAtTheEnd)),
  )
  return held?.marks
    ? {
        tick: held.start,
        marks: { ...held.marks, articulations: held.marks.articulations?.filter(isAtTheEnd) ?? [] },
      }
    : null
}

function heldThrough(
  notes: readonly BarNote[],
  { from, to }: { readonly from: Tick; readonly to: Tick },
  { own, silent }: MarkedRests,
): NotesEvent['within'] | null {
  const held = own
    .filter(({ startTick }) => !notes.some((n) => n.start === startTick))
    .map(({ startTick, marks }): BeatMarks => ({ tick: startTick, marks }))
  const within = [...held, ...silent].flatMap((each) => {
    const marks = each.tick >= from && each.tick < to ? beatMarks([each.marks]) : undefined
    return marks ? [{ ...each, marks }] : []
  })
  return within.length > 0 ? within : null
}

const pieceLyrics = (notes: readonly BarNote[], first: boolean): NoteLyrics | null =>
  (first ? notes.find((n) => n.lyrics && !n.tiedFrom)?.lyrics : undefined) ?? null

function writeVoice(
  voice: VoiceChords,
  bar: Bar,
  second: boolean,
  marked: MarkedRests,
): DraftVoice {
  const grid = voiceGrid(
    voice.chords,
    bar.meter,
    bar.ticks,
    marked.own.map(({ startTick, durationTicks, marks }) => ({
      start: startTick - bar.start,
      end: startTick - bar.start + durationTicks,
      notes: [{ marks }],
    })),
  )
  const events: (DraftEvent | RestEvent)[] = []
  let at = bar.from
  for (const chord of voice.chords) {
    const start = grid.place(chord.start)
    const end = grid.place(chord.end)
    if (start >= end) continue
    if (start > at) events.push(...rests({ start: at, end: start }, bar, grid, second, marked))
    const pieces = spellSpan(
      { start, end },
      {
        meter: bar.meter,
        bar: bar.beats,
        grid,
        forced:
          chord.notes.some((n) => n.marks?.forced) ||
          (bar.syncopations === 'simple' &&
            syncopatesBar({ start, end }, voice.chords, bar.meter, bar.beats)),
        syncopations: bar.syncopations,
      },
    )
    pieces.forEach((piece, i) => {
      const last = i === pieces.length - 1
      const marks = pieceMarks(chord.notes, i === 0, last)
      const lyrics = pieceLyrics(chord.notes, i === 0)
      const ends = last ? endedBy(chord.notes, i === 0) : null
      const here = { from: bar.start + piece.tick, to: bar.start + (pieces[i + 1]?.tick ?? end) }
      const within = heldThrough(chord.notes, here, marked)
      events.push({
        kind: 'notes',
        tick: bar.start + piece.tick,
        duration: piece.duration,
        ...inTuplet(grid, bar, piece.tick),
        ...(marks ? { marks } : {}),
        ...(lyrics ? { lyrics } : {}),
        ...(ends ? { ends } : {}),
        ...(within ? { within } : {}),
        notes: chord.notes.map((n) => ({
          midi: n.midi,
          spelled: n.spelled,
          octave: writtenOctave(n.midi, n.spelled) + writtenShift(n.marks) / 12,
          tie: !last || n.tiedTo,
          continued: i > 0 || n.tiedFrom,
          ...(bar.start + piece.tick > n.start ? { into: bar.start + piece.tick - n.start } : {}),
          ...(n.finger && i === 0 && !n.tiedFrom ? { finger: n.finger } : {}),
          ...(n.finger && n.marks && i === 0 && !n.tiedFrom
            ? { fingerMarks: fingerMarksOf(n.marks) }
            : {}),
          ...(n.fingerLater && isWithin(n.fingerLater.at, here)
            ? { fingerLater: n.fingerLater }
            : n.fingerLater && i === 0 && !n.tiedFrom
              ? { fingerLater: { to: n.fingerLater.to } }
              : {}),
          ...(n.cross ? { cross: n.cross } : {}),
          ...(n.courtesy && i === 0 && !n.tiedFrom ? { courtesy: n.courtesy } : {}),
          ...(n.marks?.uncautioned ? { uncautioned: true } : {}),
          ...(n.role ? { role: n.role } : {}),
        })),
      })
    })
    at = end
  }
  if (at < bar.ticks)
    events.push(...rests({ start: at, end: bar.ticks }, bar, grid, second, marked))
  return { events, stem: voice.stem, ...(voice.voice ? { voice: voice.voice } : {}) }
}

function crossedAccidentals(
  staves: StaffVoices,
  keysOf: (staff: StaffId) => readonly KeyFrom[],
): StaffVoices {
  const ids = Object.keys(staves).filter((id): id is StaffId => isStaffId(id))
  const crossed = ids.some((id) =>
    staves[id]?.some((voice) =>
      voice.events.some((event) => event.kind === 'notes' && event.notes.some((n) => n.cross)),
    ),
  )
  if (!crossed) return staves
  const placed = ids.flatMap((id) =>
    (staves[id] ?? []).flatMap((voice, v) =>
      voice.events.flatMap((event, e) =>
        event.kind === 'notes'
          ? [
              ...soundingGraces(event.marks).map((sounding, i) => ({
                key: `${id} ${v} ${e} grace${i}`,
                drawnOn: id,
                tick: event.tick,
                grace: true,
                sounding,
              })),
              ...event.notes.map((note, i) => ({
                key: `${id} ${v} ${e} ${i}`,
                drawnOn: note.cross ? crossedStaff(id, note.cross) : id,
                tick: event.tick,
                grace: false,
                sounding: {
                  marks: event.marks,
                  spelled: note.spelled,
                  octave: note.octave,
                  continued: note.continues === true,
                  ...(note.courtesy ? { courtesy: note.courtesy } : {}),
                },
              })),
            ]
          : [],
      ),
    ),
  )
  const accidentalOf = new Map<string, Accidental | null>()
  for (const target of ids) {
    const drawn = placed.filter((each) => each.drawnOn === target).sort(gracesFirst)
    const printed = printedAccidentals(
      drawn.map(({ sounding, tick }) => ({ ...sounding, tick })),
      keysOf(target),
    )
    drawn.forEach((each, at) => accidentalOf.set(each.key, printed[at] ?? null))
  }
  const rewritten = (id: StaffId): ScoreVoice[] =>
    (staves[id] ?? []).map((voice, v) => ({
      ...voice,
      events: voice.events.map((event, e) =>
        event.kind === 'notes'
          ? {
              ...event,
              ...(event.graceSigns && {
                graceSigns: event.graceSigns.map((_, i) => ({
                  accidental: accidentalOf.get(`${id} ${v} ${e} grace${i}`) ?? null,
                })),
              }),
              notes: event.notes.map((note, i) => {
                const accidental = accidentalOf.get(`${id} ${v} ${e} ${i}`)
                return accidental === undefined ? note : { ...note, accidental }
              }),
            }
          : event,
      ),
    }))
  return {
    ...Object.fromEntries(ids.map((id) => [id, rewritten(id)])),
    treble: rewritten('treble'),
    bass: rewritten('bass'),
  }
}

function withAccidentals(voices: readonly DraftVoice[], keys: readonly KeyFrom[]): ScoreVoice[] {
  const drafts = voices
    .flatMap((voice, v) =>
      voice.events.flatMap((event, e) =>
        event.kind === 'notes'
          ? [
              ...soundingGraces(event.marks).map((sounding, i) => ({
                at: `${v} ${e} grace${i}`,
                tick: event.tick,
                grace: true,
                sounding,
              })),
              ...event.notes.map((draft, i) => ({
                at: `${v} ${e} ${i}`,
                tick: event.tick,
                grace: false,
                sounding: { ...draft, marks: event.marks },
              })),
            ]
          : [],
      ),
    )
    .sort(gracesFirst)
  const printed = printedAccidentals(
    drafts.map(({ sounding, tick }) => ({ ...sounding, tick })),
    keys,
  )
  const accidentalOf = new Map(drafts.map(({ at }, index) => [at, printed[index] ?? null]))
  return voices.map((voice, v) => ({
    stem: voice.stem,
    ...(voice.voice ? { voice: voice.voice } : {}),
    events: voice.events.map((event, e) =>
      event.kind === 'rest'
        ? event
        : {
            ...event,
            ...(event.marks?.grace && {
              graceSigns: event.marks.grace.map((_, i) => ({
                accidental: accidentalOf.get(`${v} ${e} grace${i}`) ?? null,
              })),
            }),
            notes: event.notes.map((draft, i): WrittenNote => {
              const accidental = accidentalOf.get(`${v} ${e} ${i}`) ?? null
              return {
                midi: draft.midi,
                spelled: draft.spelled,
                octave: draft.octave,
                accidental,
                tie: draft.tie,
                ...(draft.finger ? { finger: draft.finger } : {}),
                ...(draft.fingerMarks ? { fingerMarks: draft.fingerMarks } : {}),
                ...(draft.fingerLater ? { fingerLater: draft.fingerLater } : {}),
                ...(draft.cross ? { cross: draft.cross } : {}),
                ...(draft.continued ? { continues: true } : {}),
                ...(draft.courtesy && accidental !== null ? { courtesy: draft.courtesy } : {}),
                ...(draft.uncautioned ? { uncautioned: true } : {}),
                ...(draft.role ? { role: draft.role } : {}),
                ...(draft.into ? { into: draft.into } : {}),
              }
            }),
          },
    ),
  }))
}

const STAVES_KEPT = 2000
const keptStaves = lastUsed<ScoreVoice[]>(STAVES_KEPT)

const staffWritten = (
  chords: readonly BarChord[],
  bar: KeyedBar,
  marked: readonly RestMarks[],
): ScoreVoice[] =>
  keptStaves(JSON.stringify([chords, bar, marked]), () => writeStaff(chords, bar, marked))

function writeStaff(
  chords: readonly BarChord[],
  bar: KeyedBar,
  marked: readonly RestMarks[] = [],
): ScoreVoice[] {
  const voices = separateVoices(chords)
  const written = voices.some((voice) => voice.voice !== undefined)
  const sounds = (rest: RestMarks) =>
    written ? voices.some(({ voice }) => voice === rest.voice) : rest.voice === undefined
  const silent = signsOfSilent(marked.filter((rest) => !sounds(rest)))
  const restsOf = (voice: VoiceChords, index: number): MarkedRests => ({
    own: marked.filter(
      (rest) => (written ? rest.voice === voice.voice : index === 0) && sounds(rest),
    ),
    silent: index === 0 ? silent : [],
  })
  const drafts: DraftVoice[] =
    voices.length === 0
      ? [
          {
            events: rests(
              { start: bar.from, end: bar.ticks },
              bar,
              voiceGrid([], bar.meter, bar.ticks),
              false,
              { own: marked.filter(sounds), silent },
            ),
            stem: 'auto',
          },
        ]
      : voices.map((voice, index) =>
          writeVoice(voice, bar, index > 0 && !written, restsOf(voice, index)),
        )
  return consolidatedRests(withAccidentals(drafts, bar.keys))
}

const isPlainRest = (event: ScoreEvent): event is RestEvent => isBareRest(event) && !event.hidden

function consolidatedRests(voices: ScoreVoice[]): ScoreVoice[] {
  const [first, ...others] = voices
  if (!first || others.length === 0) return voices
  const resting = first.events.filter(isPlainRest)
  const alike = (event: ScoreEvent) =>
    isPlainRest(event) &&
    resting.some(
      (rest) =>
        rest.tick === event.tick &&
        rest.duration.value === event.duration.value &&
        rest.duration.dots === event.duration.dots &&
        rest.duration.tuplet === undefined &&
        event.duration.tuplet === undefined,
    )
  return [
    first,
    ...others.map((voice) => ({
      ...voice,
      events: voice.events.map((event) =>
        event.kind === 'rest' && alike(event) ? { ...event, consolidated: true as const } : event,
      ),
    })),
  ]
}

const isSilent = (voice: ScoreVoice) => voice.events.every((event) => event.kind === 'rest')

const hasWords = (voice: ScoreVoice) =>
  voice.events.some((event) => event.kind === 'notes' && event.lyrics !== undefined)

function condensedStaff(
  voices: readonly ScoreVoice[],
  players: number,
  bar: KeyedBar,
  marked: readonly RestMarks[],
): ScoreVoice[] {
  if (voices.every(isSilent) && new Set(marked.map(voiceOf)).size < 2)
    return writeStaff(
      [],
      bar,
      marked.map(({ voice: _was, ...rest }) => rest),
    )
  const grid = voiceGrid([], bar.meter, bar.ticks)
  const all = NOTE_VOICES.slice(0, players).map((voice): ScoreVoice => {
    const found = voices.find((each) => voiceOf(each) === voice) ?? {
      events: rests({ start: bar.from, end: bar.ticks }, bar, grid, false, {
        own: marked.filter((rest) => voiceOf(rest) === voice),
        silent: [],
      }),
      stem: voiceStem(voice),
      ...voiceField(voice),
    }
    return { ...found, lyrics: 'below' }
  })
  const [first, ...others] = all
  if (!first) return all
  const heard = others.filter(
    (voice) => !isSilent(voice) || marked.some((rest) => voiceOf(rest) === voiceOf(voice)),
  )
  const upper: ScoreVoice = {
    ...first,
    ...(heard.length === 0 ? { stem: 'auto' } : {}),
    lyrics: heard.some(hasWords) ? 'above' : 'below',
  }
  return [upper, ...heard]
}

const isCue = (voice: ScoreVoice): boolean =>
  voice.events.some((event) => event.kind === 'notes') &&
  voice.events.every((event) => event.kind !== 'notes' || event.marks?.cue === true)

function restUnderCue(voices: ScoreVoice[], bar: KeyedBar): ScoreVoice[] {
  if (voices.length === 0 || !voices.every(isCue)) return voices
  const [only, second] = voices
  const above: readonly ScoreVoice[] = only && !second ? [{ ...only, stem: 'up' }] : voices
  const free = NOTE_VOICES.find((voice) => !above.some((each) => voiceOf(each) === voice))
  const shown = free === undefined ? above.slice(0, -1) : above
  const voice = free ?? voiceOf(above.at(-1) ?? {})
  return [
    ...shown.map((each): ScoreVoice => ({ ...each, cue: true })),
    ...writeStaff([], bar).map((each): ScoreVoice => ({
      ...each,
      stem: 'down',
      ...voiceField(voice),
    })),
  ]
}

const blankStaff = (bar: Bar): ScoreVoice[] => [
  {
    events: rests(
      { start: bar.from, end: bar.ticks },
      bar,
      voiceGrid([], bar.meter, bar.ticks),
      true,
    ),
    stem: 'auto',
  },
]

function tiedOut(staves: StaffVoices, written: readonly StaffId[]): Set<string> {
  const held = new Set<string>()
  for (const id of written) {
    for (const voice of staves[id] ?? []) {
      const last = voice.events.at(-1)
      if (last?.kind !== 'notes') continue
      for (const written of last.notes) if (written.tie) held.add(heldKey(id, written.midi))
    }
  }
  return held
}

function staffClefs(
  clefs: ClefsInForce,
  single: readonly { readonly clef: Clef }[],
): Pick<Measure, 'clefs'> {
  const changed: Partial<Record<StaffId, Clef>> = {}
  single.forEach(({ clef }, place) => {
    const staff = singleStaff(place)
    const now = clefs[place] ?? clef
    if (now !== clefOf(staff)) changed[staff] = now
  })
  if (clefs.rh !== clefOf('treble')) changed.treble = clefs.rh
  if (clefs.lh !== clefOf('bass')) changed.bass = clefs.lh
  return Object.keys(changed).length > 0 ? { clefs: changed } : {}
}

export function staffClefAt(music: TimedMusic, index: number, staff: StaffId): Clef {
  if (isSingleStaff(staff)) {
    const place = staffPlace(staff)
    return clefsInForce(music.bars)[index]?.[place] ?? music.staves?.[place]?.clef ?? clefOf(staff)
  }
  const hand = staff === 'treble' ? 'rh' : 'lh'
  return clefsInForce(music.bars)[index]?.[hand] ?? clefOf(staff)
}

function pedalIn(
  pedal: readonly PedalEvent[] | undefined,
  start: Tick,
  ticks: Tick,
  last: boolean,
): Pick<Measure, 'pedal' | 'pedalsHeld'> {
  const held = pedalsHeldAt(pedal ?? [], start)
  const own = (pedal ?? []).filter(
    ({ tick }) => tick >= start && (tick < start + ticks || (last && tick === start + ticks)),
  )
  return {
    ...(own.length > 0 ? { pedal: own } : {}),
    ...(held.length > 0 ? { pedalsHeld: held } : {}),
  }
}

function writtenNotes(
  music: TimedMusic,
  shiftAt: (place: number, tick: Tick) => number,
): readonly TimedNote[] {
  return music.notes.map((n) => {
    const shift = n.hand === 'staff' ? shiftAt(n.staff ?? 0, n.startTick) : 0
    if (shift === 0) return n
    const key = keyInForce(music, n.startTick)
    const moved = <Note extends Pick<TimedNote, 'midi' | 'spelled'>>(note: Note): Note => ({
      ...note,
      midi: midi(note.midi + shift),
      spelled: transposeNote(note.spelled, key.tonic, transposedKey(key, shift).tonic, 2),
    })
    const grace = n.marks?.grace?.map(moved)
    return { ...moved(n), ...(grace ? { marks: { ...n.marks, grace } } : {}) }
  })
}

function condensedOf(groups: Condensed): ReadonlyMap<SingleStaff, readonly SingleStaff[]> {
  return new Map(groups.flatMap(([first, ...rest]) => (first ? [[first, rest]] : [])))
}

const endStaff = (span: PlacedSpan, staff: StaffId): StaffId => {
  const crossing = endStaffOf(span)
  return crossing ? crossedStaff(staff, crossing) : staff
}

function scoreSpans(
  music: TimedMusic,
  written: readonly StaffId[],
): Pick<Score, 'spans' | 'ossiaSpans'> {
  const first = music.bars[0]?.startTick ?? 0
  const lastBar = music.bars.at(-1)
  const end = lastBar ? lastBar.startTick + beatsToTicks(lastBar.beats) : first
  const placed = (
    spans: readonly PlacedSpan[] | undefined,
    notes: readonly TimedNote[] = [],
  ): ScoreSpan[] => {
    const startingAt = new Map<Tick, TimedNote[]>()
    for (const n of spans?.some((span) => span.kind === 'tie') ? notes : []) {
      const beside = startingAt.get(n.startTick)
      if (beside) beside.push(n)
      else startingAt.set(n.startTick, [n])
    }
    const placedAt = (tick: Tick, part: PartPlace) =>
      (startingAt.get(tick) ?? []).filter((n) => samePart(n, part))
    return (spans ?? []).flatMap((span) => {
      const pitchesOf = (tie: PlacedSpan) =>
        !isCurve(tie)
          ? []
          : tiedPitches(tie, placedAt(tie.from, tie), placedAt(tie.to, endPartOf(tie))).map(
              ({ midi }) => midi,
            )
      const staff = staffOf(span)
      const { hand: _hand, staff: _place, ...own } = span
      return written.includes(staff) &&
        written.includes(endStaff(span, staff)) &&
        span.from <= end &&
        span.to >= first
        ? own.kind === 'tie'
          ? pitchesOf(span).map((pitch) => ({ ...own, staff, pitch }))
          : [{ ...own, staff }]
        : []
    })
  }
  const spans = placed(music.spans, music.notes)
  const ossiaSpans = placed(music.ossiaSpans, music.ossia)
  return {
    ...(spans.length > 0 ? { spans } : {}),
    ...(ossiaSpans.length > 0 ? { ossiaSpans } : {}),
  }
}

function scoreSuspensions(
  music: TimedMusic,
  written: readonly StaffId[],
): Pick<Score, 'suspensions'> {
  const suspensions = [...(music.suspensionsHeld ?? []), ...suspensionsOf(music)].flatMap(
    ({ hand, staff: place, ...own }) => {
      const staff = staffOf({ hand, ...(place === undefined ? {} : { staff: place }) })
      return written.includes(staff) ? [{ ...own, staff }] : []
    },
  )
  return suspensions.length > 0 ? { suspensions } : {}
}

const evenlySpaced = ({ noteSpacing: _spacing, systemRoom: _room, ...marks }: BarMarks): BarMarks =>
  marks

function restsOfOthers(voices: ScoreVoice[], shown: NotationLayout['voiceRests']): ScoreVoice[] {
  if (shown !== 'hidden') return voices
  const [first, ...others] = voices
  if (!first) return voices
  return [
    first,
    ...others.map((voice) => ({
      ...voice,
      events: voice.events.map((event) => (isBareRest(event) ? { ...event, hidden: true } : event)),
    })),
  ]
}

function stemmed(voices: ScoreVoice[], stems: VoiceStems | undefined): ScoreVoice[] {
  if (!stems) return voices
  return voices.map((voice) => {
    const set = stems[voiceOf(voice)]
    return voice.stem === 'auto' || set === undefined ? voice : { ...voice, stem: set }
  })
}

function voicesShown(music: TimedMusic, voices: NotationLayout['voices']): TimedMusic {
  if (!voices) return music
  const shown = (part: Pick<TimedNote, 'hand' | 'staff'> & { readonly voice?: OtherVoice }) =>
    voices[staffOf(part)]?.includes(voiceOf(part)) ?? true
  return {
    ...music,
    notes: music.notes.filter(shown),
    ...(music.rests ? { rests: music.rests.filter(shown) } : {}),
    ...(music.spans ? { spans: music.spans.filter(shown) } : {}),
    ...(music.suspensionsHeld ? { suspensionsHeld: music.suspensionsHeld.filter(shown) } : {}),
  }
}

export function notate(whole: TimedMusic, layout: NotationLayout = WHOLE_SCORE): Score {
  const shownMusic = voicesShown(musicMoved(whole, layout.moves), layout.voices)
  const cues = restingCues(shownMusic, layout.cues ?? [])
  const switching = switchedMusic(cuedMusic(shownMusic, cues), layout.switching ?? [])
  const condensing = condensedMusic(switching.music, layout.condensed ?? [])
  const music = condensing.music
  const condensed = condensedOf(condensing.groups)
  const absorbed = new Set([
    ...condensing.groups.flatMap((group) => group.slice(1)),
    ...[...switching.absorbed].map(singleStaff),
  ])
  const divided = dividedStaves(music, layout.divided ?? [], layout.divisiWords)
  const labels = [...switching.labels, ...divided.labels, ...cueLabels(shownMusic, cues)]
  const single = music.staves ?? []
  const shifts = single.map(({ transposition }) =>
    layout.pitch === 'concert' ? 0 : (transposition ?? 0),
  )
  const changing = layout.pitch === 'concert' ? null : switching.transpositions
  const shiftIn = (place: number, bar: number) => changing?.get(place)?.[bar] ?? shifts[place] ?? 0
  const switchesIn = (place: number, bar: number) =>
    changing?.has(place)
      ? (switching.switches.get(bar) ?? []).filter((each) => staffPlace(each.staff) === place)
      : []
  const shiftAt = (place: number, tick: Tick) => {
    if (!changing?.has(place)) return shifts[place] ?? 0
    const bar = barAt(music.bars, tick)
    return (
      switchesIn(place, bar).findLast((each) => each.tick <= tick)?.transposition ??
      shiftIn(place, bar)
    )
  }
  const notes = writtenNotes(music, shiftAt)
  const ossia = writtenNotes({ ...music, notes: music.ossia ?? [] }, shiftAt)
  const shown = layout.staves
  const written: readonly StaffId[] = stavesInOrder(single, music.pianoAt).filter(
    (id) =>
      (isSingleStaff(id) && !single[staffPlace(id)]?.extra
        ? !absorbed.has(id)
        : music.piano !== false) &&
      (shown === undefined || shown.includes(id)),
  )
  const absentIn = (id: StaffId, bar: number, silent: boolean) => {
    const extra = isSingleStaff(id) ? single[staffPlace(id)]?.extra : undefined
    return extra !== undefined && silent && !extraShownIn(extra, bar)
  }
  const extras = written.filter((id) => isSingleStaff(id) && single[staffPlace(id)]?.extra)
  const echoed = new Set(
    music.notes.flatMap((n) =>
      n.hand === 'staff' && n.lyrics && written.includes(staffOf(n)) ? [n.lyrics] : [],
    ),
  )
  const opens = music.bars[0]?.startTick ?? 0
  let tiedOn = new Set(
    music.continued
      ? notes.filter((n) => n.startTick < opens).map((n) => heldKey(staffOf(n), n.midi))
      : [],
  )
  let ossiaTiedOn = new Set<string>()
  const clefs = clefsInForce(music.bars)
  const pickup = !music.continued && opensOnPickup(music.bars, music.meter)
  const rehearsals = rehearsalTexts(music.bars, pickup)
  const measures = music.bars.map((placed, index): Measure => {
    const rehearsal = placed.rehearsal ?? rehearsals.get(index)
    const keysOf = (id: StaffId): readonly KeyFrom[] => {
      const key = placed.key ?? music.key
      if (!isSingleStaff(id)) return keyChanges(key, [])
      const place = staffPlace(id)
      return keyChanges(
        transposedKey(key, shiftIn(place, index)),
        switchesIn(place, index).map(({ tick, transposition }) => ({
          from: tick,
          key: transposedKey(key, transposition),
        })),
      )
    }
    const { meter, time, from, ticks, irregular, beats } = writtenBar(
      music.bars,
      index,
      music.meter,
      music.continued,
    )
    const bar: Bar = {
      start: placed.startTick - from,
      ticks: from + ticks,
      from,
      beats,
      meter,
      syncopations: layout.syncopations ?? 'simple',
      lines: (placed.midBarlines ?? []).map(({ at }) => at + from),
    }
    const chords = barChords(notes, bar, tiedOn, echoed)
    const markedRests = (id: StaffId) =>
      (music.rests ?? []).filter(
        (rest) =>
          staffOf(rest) === id &&
          rest.startTick >= placed.startTick &&
          rest.startTick < placed.startTick + ticks,
      )
    const absent = [
      ...extras.filter((id) =>
        absentIn(id, index, !chords.has(id) && markedRests(id).length === 0),
      ),
      ...written.filter(
        (id) => isSingleStaff(id) && switching.apart.get(staffPlace(id))?.has(index) === false,
      ),
    ]
    const staff = (id: StaffId): ScoreVoice[] => {
      if (!written.includes(id)) return []
      if (absent.includes(id) || (isSingleStaff(id) && divided.blank.get(index)?.includes(id)))
        return blankStaff(bar)
      const keyed = { ...bar, keys: keysOf(id) }
      const marked = markedRests(id)
      const voices = restUnderCue(staffWritten(chords.get(id) ?? [], keyed, marked), keyed)
      const others = isSingleStaff(id) ? condensed.get(id) : undefined
      return restsOfOthers(
        stemmed(
          others ? condensedStaff(voices, others.length + 1, keyed, marked) : voices,
          layout.stems,
        ),
        layout.voiceRests,
      )
    }
    const staves: StaffVoices = crossedAccidentals(
      {
        ...Object.fromEntries(written.map((id) => [id, staff(id)])),
        treble: staff('treble'),
        bass: staff('bass'),
      },
      keysOf,
    )
    tiedOn = tiedOut(staves, written)
    const ossiaChords = barChords(ossia, bar, ossiaTiedOn, echoed)
    const ossiaStaves: Partial<StaffVoices> = Object.fromEntries(
      written.flatMap((id) => {
        const chords = ossiaChords.get(id)
        return chords && chords.length > 0
          ? [[id, writeStaff(chords, { ...bar, keys: keysOf(id) })]]
          : []
      }),
    )
    ossiaTiedOn = tiedOut({ treble: [], bass: [], ...ossiaStaves }, written)
    const marked = labels
      .filter((label) => label.bar === index && written.includes(singleStaff(label.place)))
      .map(({ place, tick, text, kind }) => ({ staff: singleStaff(place), tick, text, kind }))
    return {
      startTick: placed.startTick,
      ticks,
      ...(from > 0 ? { from } : {}),
      time,
      ...(irregular ? { irregular: true as const } : {}),
      ...(placed.timeAnnounced && !irregular ? { timeAnnounced: true as const } : {}),
      ...(placed.key ? { key: placed.key } : {}),
      ...(placed.tempo ? { tempo: placed.tempo } : {}),
      ...(layout.evenlySpaced ? evenlySpaced(barMarksOf(placed)) : barMarksOf(placed)),
      ...(placed.places ? { places: placed.places } : {}),
      ...(placed.heading ? { heading: placed.heading } : {}),
      ...(rehearsal ? { rehearsal } : {}),
      ...staffClefs(clefs[index] ?? HOME_CLEF, single),
      ...(switching.transpositions.size > 0
        ? {
            transpositions: Object.fromEntries(
              [...switching.transpositions].map(([place, inForce]) => [
                singleStaff(place),
                inForce[index] ?? 0,
              ]),
            ),
          }
        : {}),
      ...(switching.switches.has(index) ? { switches: switching.switches.get(index) ?? [] } : {}),
      staves,
      ...(absent.length > 0 ? { absent } : {}),
      ...(Object.keys(ossiaStaves).length > 0 ? { ossia: ossiaStaves } : {}),
      chords: (music.plain || layout.chords === false ? [] : music.chords)
        .filter(
          (chord) =>
            chord.startTick >= placed.startTick && chord.startTick < placed.startTick + ticks,
        )
        .map(({ startTick, symbol, look, capo }) => ({
          tick: startTick,
          symbol,
          ...(look ? { look } : {}),
          ...(capo ? { capo } : {}),
        })),
      ...pedalIn(music.pedal, placed.startTick, ticks, index === music.bars.length - 1),
      ...(marked.length > 0 ? { labels: marked } : {}),
    }
  })
  return {
    key: music.key,
    meter: music.meter,
    ...(music.timeSymbol ? { timeSymbol: true } : {}),
    ...(music.timeHidden ? { timeHidden: true } : {}),
    ...(music.plain ? { plain: true } : {}),
    ...(music.tempoUnit ? { tempoUnit: music.tempoUnit } : {}),
    ...(music.tempoText ? { tempoText: music.tempoText } : {}),
    ...(music.tempoTo ? { tempoTo: music.tempoTo } : {}),
    staves: presentStaves(written, measures),
    ...(extras.length > 0 ? { extras } : {}),
    ...(shifts.some((shift) => shift !== 0)
      ? {
          transposed: Object.fromEntries(
            shifts.flatMap((shift, place) => (shift === 0 ? [] : [[singleStaff(place), shift]])),
          ),
        }
      : {}),
    ...(layout.pitch === 'concert' && single.some(({ transposition }) => transposition)
      ? {
          concert: Object.fromEntries(
            single.flatMap(({ transposition }, place) =>
              transposition ? [[singleStaff(place), transposition]] : [],
            ),
          ),
        }
      : {}),
    measures: drawnAs(measures, layout.multiRests === true),
    ...scoreSpans({ ...music, notes, ossia }, written),
    ...scoreSuspensions(music, written),
    ...(pickup ? { pickup: true } : {}),
    ...(condensed.size > 0 ? { condensed: Object.fromEntries(condensed) } : {}),
    ...(layout.answersHidden ? { answersHidden: true } : {}),
    ...(music.sungLines ? { sungLines: music.sungLines } : {}),
    ...(music.heldWords ? { heldWords: music.heldWords } : {}),
    ...(divided.any ? { optimize: true } : {}),
    ...(layout.brackets ? { brackets: layout.brackets } : {}),
  }
}
