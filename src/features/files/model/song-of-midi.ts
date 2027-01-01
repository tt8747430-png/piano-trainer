import type { PlacedNote } from '@piano/music/arrangement'
import { defaultPattern } from '@/entities/pattern'
import {
  PIECE_TEMPO,
  readSharedSong,
  writeDraft,
  type Draft,
  type DraftBar,
  type DraftChord,
  type SectionMark,
  keptTempo,
} from '@/entities/piece'
import { quantise, soundedPresses, takeGrids, type QuantisedNote, type Take } from '@/entities/take'
import type { MidiFile, MidiPart } from '@/shared/lib/read-midi-file'
import {
  barTicks,
  harmonyIn,
  beatIsDotted,
  metersInOneBeat,
  inferMinor,
  keyOfNotes,
  keysOverTime,
  keySymbol,
  meterOf,
  midi,
  onThePiano,
  pitchClass,
  pedalLine,
  readChordSymbol,
  signatureKey,
  spellInKey,
  TICKS_PER_BEAT,
  type Key,
  type Meter,
  type Midi,
  type PedalEvent,
  type TempoChange,
  type Tick,
} from '@piano/music'
import { BARS_PER_SYSTEM, shortStaffName, ticksOf, type Duration } from '@piano/music/notation'
import { sectionMarkOf, type LeftKind } from './draft-of-score'
import { isNear, wordsOnNotes } from './midi-words'
import { readSafely, titleOf, type SongFileResult } from './song-of-music-xml'

const PIANO_NAME = /piano|pno|klav|keyboard|right hand|left hand|фортеп|рояль|пианино|правая|левая/i
const INSTRUMENT_TITLE =
  /^(?:(?:acoustic|bright|digital|electric|grand|upright)\s+)*(?:piano|pianoforte|keyboard|klavier|клавир|пианино|рояль)(?:\s+(?:left|right|lh|rh|\d+))?$|^(?:left|right) hand$|^(?:левая|правая) рука$/i

const QUALITIES =
  'solo|first|second|1st|2nd|soprano|alto|tenor|baritone|bass|electric|acoustic|classical|nylon|steel|french|english|double|первая|вторая|первый|второй|альт|тенор|сопрано'
const PLAYERS = [
  'violin|viola|cello|violoncello|contrabass|double bass|strings?|vln|vla|vc',
  'flute|piccolo|recorder|oboe|clarinet|bassoon|saxophone|sax|fl|ob|cl',
  'trumpet|trombone|horn|tuba|cornet|tpt|tbn',
  'guitar|ukulele|banjo|mandolin|accordion|harmonica',
  'soprano|alto|tenor|baritone|voice|vocal|choir',
  'скрипка|альт|виолончель|контрабас|флейта|гобой|кларнет|фагот|саксофон|труба|тромбон|валторна|туба',
  'гитара|баян|аккордеон|балалайка|домра|сопрано|тенор|баритон|голос|вокал|хор',
].join('|')
const OTHER_INSTRUMENT = new RegExp(
  `^(?:(?:${QUALITIES})\\s+)*(?:${PLAYERS})s?\\.?(?:\\s+(?:in\\s+\\S+|\\d+|[ivx]+|solo))*$`,
  'iu',
)

const namesInstrument = (name: string): boolean =>
  INSTRUMENT_TITLE.test(name) || OTHER_INSTRUMENT.test(name) || shortStaffName(name) !== undefined

export const MIDI_QUANTIZE = ['auto', '8', '16', '8t'] as const
type MidiQuantize = (typeof MIDI_QUANTIZE)[number]

export interface MidiImportChoice {
  readonly split: Midi
  readonly quantize: MidiQuantize
  readonly chords: boolean
}

export const MIDI_IMPORT: MidiImportChoice = { split: midi(60), quantize: 'auto', chords: false }
const BASS_BELOW: Midi = midi(60)
const MIDI_TEMPO = 120

function takeOf(parts: readonly MidiPart[], msPerTick: number, tempo: number, meter: Meter): Take {
  const notes = parts
    .flatMap((part) => part.notes)
    .map((n) => ({
      midi: midi(n.key),
      at: n.on * msPerTick,
      held: (n.off - n.on) * msPerTick,
      velocity: n.velocity,
    }))
    .sort((a, b) => a.at - b.at || b.held - a.held)
  return {
    id: 'take-1',
    pieceId: 'import',
    made: 0,
    tempo,
    meter,
    fromBar: 1,
    notes,
    pedals: [],
    length: notes.reduce((end, n) => Math.max(end, n.at + n.held), 0),
    bars: [],
  }
}

function gridError(take: Take, step: Tick): number {
  return take.notes.reduce((sum, n) => {
    const tick = (n.at / 1000) * (take.tempo / 60) * TICKS_PER_BEAT
    return sum + Math.abs(tick - Math.round(tick / step) * step)
  }, 0)
}

const ofKey = (key: MidiQuantize) => (grid: Duration) =>
  `${grid.value}${grid.tuplet ? 't' : ''}` === key && grid.dots === 0

const AS_WRITTEN = { fillGaps: false, graces: false, staccato: false, tenuto: false } as const

function snapped(take: Take, quantize: MidiQuantize): QuantisedNote[] {
  const grids = takeGrids(take.meter)
  const chosen = quantize === 'auto' ? undefined : grids.find(ofKey(quantize))
  if (chosen) return quantise(take, chosen, AS_WRITTEN, true)
  const sixteenth = grids.find((grid) => grid.value === 16 && !grid.tuplet)
  const triplet = grids.find((grid) => grid.tuplet)
  if (!sixteenth) return []
  const plain = gridError(take, ticksOf(sixteenth, take.meter))
  const three = triplet ? gridError(take, ticksOf(triplet, take.meter)) : Infinity
  return quantise(take, three < plain / 2 ? (triplet ?? sixteenth) : sixteenth, AS_WRITTEN, true)
}

const NOTE_PLACES = [1, 2, 4, 3, 8, 6, 16, 12, 5, 7, 9, 10] as const
const NARROWEST_PLACE = 12

type Places = (typeof NOTE_PLACES)[number]

interface WrittenPlace {
  readonly quarters: number
  readonly places: Places
}

function placeWritten(fileTick: number, division: number): WrittenPlace | undefined {
  const whole = Math.floor(fileTick / division)
  const into = fileTick - whole * division
  for (const places of NOTE_PLACES) {
    const step = division / places
    if (step < NARROWEST_PLACE) continue
    const place = Math.round(into / step)
    if (Math.abs(into - place * step) < 1) return { quarters: whole + place / places, places }
  }
  return undefined
}

const SIXTEENTHS: Places = 4
const SIXTY_FOURTHS: Places = 16
const WRITTEN_SHARE = 1 / 2

function nearestPlace(fileTick: number, division: number, used: ReadonlySet<Places>): WrittenPlace {
  const quarter = fileTick / division
  const [nearest = { quarters: quarter, places: SIXTY_FOURTHS }] = [...used, SIXTY_FOURTHS]
    .map((places) => ({ quarters: Math.round(quarter * places) / places, places }))
    .sort((a, b) => Math.abs(a.quarters - quarter) - Math.abs(b.quarters - quarter))
  return nearest
}

const IN_GROUPS: readonly Places[] = [5, 7, 9, 10]

const wholeQuarter = ({ quarters }: WrittenPlace): number => Math.floor(quarters)
const isTuplet = (places: number): boolean => !Number.isInteger(Math.log2(places))
const fitTogether = (one: Places, other: Places): boolean =>
  NOTE_PLACES.some((places) => places % one === 0 && places % other === 0)

function withoutLonePlaces(
  starts: readonly (WrittenPlace | undefined)[],
): readonly (WrittenPlace | undefined)[] {
  const groups = new Map<string, Set<number>>()
  const groupOf = (start: WrittenPlace) => `${wholeQuarter(start)} ${start.places}`
  for (const start of starts) {
    if (!start) continue
    const there = groups.get(groupOf(start)) ?? new Set()
    groups.set(groupOf(start), there.add(start.quarters))
  }
  return starts.map((start) =>
    start && IN_GROUPS.includes(start.places) && groups.get(groupOf(start))?.size === 1
      ? undefined
      : start,
  )
}

function endWritten(
  off: number,
  start: WrittenPlace,
  division: number,
  startsIn: ReadonlyMap<number, ReadonlySet<Places>>,
  used: ReadonlySet<Places>,
): number {
  const canEnd = (end: WrittenPlace): boolean => {
    if (wholeQuarter(end) === wholeQuarter(start)) return fitTogether(start.places, end.places)
    const struck = [...(startsIn.get(wholeQuarter(end)) ?? [])]
    return (
      !isTuplet(end.places) ||
      struck.some((places) => isTuplet(places) && fitTogether(places, end.places))
    )
  }
  const end = placeWritten(off, division)
  if (end && used.has(end.places) && end.quarters > start.quarters && canEnd(end))
    return end.quarters
  const quarter = off / division
  const later = Math.floor(quarter) > wholeQuarter(start)
  const own = isTuplet(start.places) ? start.places : Math.max(start.places, SIXTEENTHS)
  const places = later && isTuplet(own) ? SIXTEENTHS : own
  return Math.max(Math.round(quarter * places) / places, start.quarters + 1 / places)
}

function asWritten(
  parts: readonly MidiPart[],
  division: number,
  perBeat: number,
): QuantisedNote[] | undefined {
  const tickAt = (quarters: number): Tick => Math.round((quarters / perBeat) * TICKS_PER_BEAT)
  const struck = parts.flatMap((part) => part.notes)
  const exact = withoutLonePlaces(struck.map(({ on }) => placeWritten(on, division)))
  const fitting = exact.filter((place) => place !== undefined)
  if (fitting.length < struck.length * WRITTEN_SHARE) return undefined
  const used = new Set<Places>([1, 2, SIXTEENTHS, ...fitting.map(({ places }) => places)])
  const starts = struck.map(({ on }, i) => exact[i] ?? nearestPlace(on, division, used))
  const startsIn = new Map<number, Set<Places>>()
  for (const start of starts) {
    const there = startsIn.get(wholeQuarter(start)) ?? new Set()
    startsIn.set(wholeQuarter(start), there.add(start.places))
  }
  const notes = struck.map(({ key, off }, i): QuantisedNote => {
    const start = starts[i] ?? { quarters: 0, places: 1 }
    const startTick = tickAt(start.quarters)
    const endTick = tickAt(endWritten(off, start, division, startsIn, used))
    return { midi: midi(key), startTick, durationTicks: endTick - startTick }
  })
  const inOrder = notes.toSorted(
    (a, b) => a.startTick - b.startTick || a.midi - b.midi || b.durationTicks - a.durationTicks,
  )
  const last = new Map<Midi, number>()
  const kept: QuantisedNote[] = []
  for (const n of inOrder) {
    const at = last.get(n.midi)
    const before = at === undefined ? undefined : kept[at]
    if (before?.startTick === n.startTick) continue
    if (at !== undefined && before && before.startTick + before.durationTicks > n.startTick)
      kept[at] = { ...before, durationTicks: n.startTick - before.startTick }
    last.set(n.midi, kept.length)
    kept.push(n)
  }
  return kept
}

function placeParts(parts: readonly MidiPart[]): {
  rh: MidiPart[]
  lh: MidiPart[]
  split: MidiPart[]
  staves: MidiPart[]
} {
  const mean = (part: MidiPart) =>
    part.notes.reduce((sum, n) => sum + n.key, 0) / Math.max(1, part.notes.length)
  const named = parts.filter((part) => PIANO_NAME.test(part.name ?? ''))
  const playsOther = parts.some((part) => OTHER_INSTRUMENT.test(part.name ?? ''))
  const unnamed = parts.length <= 2 && !playsOther ? parts : []
  const piano = named.length > 0 ? named : unnamed
  const others = parts.filter((part) => !piano.includes(part))
  if (piano.length === 1) return { rh: [], lh: [], split: [...piano], staves: others }
  const [high, low] = piano.toSorted((a, b) => mean(b) - mean(a))
  return {
    rh: high ? [high] : [],
    lh: low ? [low] : [],
    split: piano.toSorted((a, b) => mean(b) - mean(a)).slice(2),
    staves: others,
  }
}

const OPENING_SHARE = 1 / 4

interface Tempos {
  readonly opening: number
  readonly later: MidiFile['tempos']
}

function temposFromStart({ tempos, division }: MidiFile): Tempos {
  const atStart = tempos.filter(({ tick }) => tick <= division * OPENING_SHARE)
  const opening = atStart.at(-1)?.quarters ?? MIDI_TEMPO
  return { opening, later: tempos.slice(atStart.length) }
}

export const songOfMidi = (
  file: MidiFile,
  fileName: string,
  choice: MidiImportChoice = MIDI_IMPORT,
): SongFileResult => readSafely(() => songOfParts(file, fileName, choice))

function songOfParts(
  file: MidiFile,
  fileName: string,
  { split: at, quantize, chords: withChords }: MidiImportChoice,
): SongFileResult {
  const leftOut: Partial<Record<LeftKind, number>> = {}
  const leave = (kind: LeftKind, count = 1) => {
    if (count > 0) leftOut[kind] = (leftOut[kind] ?? 0) + count
  }
  leave('notes', file.drums)
  const played = file.parts
    .map((part) => {
      const notes = part.notes.map((n) => ({ ...n, key: onThePiano(n.key) }))
      return { ...part, notes }
    })
    .filter((part) => part.notes.length > 0)
  if (played.length === 0) return { ok: false, problem: 'not-a-score' }
  const title = titleOf(
    file.title && !namesInstrument(file.title) ? file.title : undefined,
    fileName,
  )

  const upbeat = upbeatOf(file.times, file.division)
  const written = upbeat === undefined ? file.times : withBarsJoined(file.times, file.division)
  const lastOff = Math.max(...played.flatMap((part) => part.notes.map((n) => n.off)))
  const completed = upbeat !== undefined && completesUpbeat(written, file.division, upbeat, lastOff)
  const [time, ...times] = written.slice(upbeat ? 1 : 0, completed ? -1 : undefined)
  const inBeat = metersInOneBeat(
    [time, ...times].flatMap((each) => (each && meterOf(each.count, each.unit)) ?? []),
  )
  const meter = inBeat((time && meterOf(time.count, time.unit)) ?? '4/4')
  if (time && !meterOf(time.count, time.unit)) leave('timeSignatures')
  const { opening: quarters, later: tempos } = temposFromStart(file)
  const perBeat = beatIsDotted(meter) ? 1.5 : 1
  const beats = quarters / perBeat
  const {
    sections: opened,
    last,
    unread,
    placeOf,
  } = barMap(times, file.division, meter, inBeat, upbeat)
  leave('timeSignatures', unread)
  const tickOf = (fileTick: number): Tick => placeOf(fileTick / file.division)
  const place = (tick: Tick): Tick => placeOf((tick / TICKS_PER_BEAT) * perBeat)
  const placed = (n: QuantisedNote): QuantisedNote => {
    const start = place(n.startTick)
    return { ...n, startTick: start, durationTicks: place(n.startTick + n.durationTicks) - start }
  }
  const msPerTick = 60_000 / quarters / file.division
  const key = keyOfNotes(
    played.flatMap((part) => part.notes.map((n) => ({ key: n.key, length: n.off - n.on }))),
  )

  const { rh, lh, split, staves } = placeParts(played)
  const notesOf = (parts: readonly MidiPart[]) =>
    parts.length === 0
      ? []
      : (
          (quantize === 'auto' ? asWritten(parts, file.division, perBeat) : undefined) ??
          snapped(takeOf(parts, msPerTick, beats, meter), quantize)
        ).map(placed)
  const both = notesOf(split)
  const hands = {
    rh: [...notesOf(rh), ...both.filter((n) => n.midi >= at)],
    lh: [...notesOf(lh), ...both.filter((n) => n.midi < at)],
  }
  const single = staves.map((part) => ({ part, notes: notesOf([part]) }))
  const end = [...hands.rh, ...hands.lh, ...single.flatMap((each) => each.notes)].reduce(
    (latest, n) => Math.max(latest, n.startTick + n.durationTicks),
    0,
  )
  const sections = withUpbeat(
    [
      ...opened,
      {
        meter: last.meter,
        ...lengthOf(last),
        bars: Math.max(1, Math.ceil((end - last.tick) / fullBar(last))),
        ...(completed
          ? { lastTicks: fullBar(last) - Math.round(upbeat * ticksPerQuarter(last.meter)) }
          : {}),
      },
    ],
    upbeat && Math.round(upbeat * ticksPerQuarter(meter)),
  )
  const length = sections.reduce((sum, section) => sum + sectionTicks(section), 0)
  const barStarts: Tick[] = []
  sections.reduce((tick, section) => {
    for (let bar = 0; bar < section.bars; bar += 1) barStarts.push(tick + ticksBefore(section, bar))
    return tick + sectionTicks(section)
  }, 0)
  const everyNote = [...hands.rh, ...hands.lh, ...single.flatMap((each) => each.notes)]
  const signed = file.keys.filter((each) => Math.abs(each.fifths) <= 7)
  const [opening] = signed
  const opensMinor =
    opening !== undefined &&
    !signed.some((each) => each.minor) &&
    inferMinor(opening.fifths, everyNote, {
      firstBarEnd: barStarts[1] ?? length,
      lastBarStart: barStarts.at(-1) ?? 0,
      title,
    })
  const barKeys: readonly Key[] =
    signed.length > 0
      ? barStarts.map((start) => {
          const inForce = signed.findLast((each) => tickOf(each.tick) <= start) ?? opening
          return inForce
            ? signatureKey(
                inForce.fifths,
                inForce.minor || (opensMinor && inForce.fifths === opening?.fifths),
              )
            : key
        })
      : keysOverTime(
          everyNote.map((n) => ({ key: n.midi, start: n.startTick, length: n.durationTicks })),
          barStarts,
          end,
        )
  const keyChangeAt = (bar: number) => {
    const own = barKeys[bar]
    const before = bar === 0 ? undefined : barKeys[bar - 1]
    return own && before && keySymbol(own) !== keySymbol(before) ? { keyChange: own } : {}
  }
  const keyAt = (tick: Tick): Key =>
    barKeys[barStarts.findLastIndex((start) => start <= tick)] ?? key
  const spelled = (n: QuantisedNote): PlacedNote => ({
    midi: n.midi,
    spelled: spellInKey(pitchClass(n.midi), keyAt(n.startTick)),
    startTick: n.startTick,
    durationTicks: n.durationTicks,
  })
  const handNotes = { rh: hands.rh.map(spelled), lh: hands.lh.map(spelled) }
  const staffNotes = single.map(({ notes }) => notes.map(spelled))
  const sounding = [...handNotes.rh, ...handNotes.lh, ...staffNotes.flat()].map((n) => ({
    midi: n.midi,
    start: n.startTick,
    duration: n.durationTicks,
  }))
  let lastSymbol: string | null = null
  const chordsOf = (barStart: Tick, length: Tick): DraftChord[] => {
    if (!withChords) return []
    const placedChords: DraftChord[] = []
    for (let at = 0; at < length; at += TICKS_PER_BEAT) {
      const found = harmonyIn(
        sounding,
        { from: barStart + at, to: barStart + Math.min(length, at + TICKS_PER_BEAT) },
        keyAt(barStart),
      )
      const chord = found && readChordSymbol(found.symbol)
      if (!chord || found.symbol === lastSymbol) continue
      lastSymbol = found.symbol
      placedChords.push({ at, chord })
    }
    return placedChords
  }

  const barTempos = new Map<number, TempoChange[]>()
  let heard = quarters
  for (const change of tempos) {
    if (Math.abs(change.quarters - heard) <= 0.5) continue
    heard = change.quarters
    const at = tickOf(change.tick)
    const mark = Math.round(change.quarters / perBeat)
    const bar = barStarts.findLastIndex((start) => start <= at)
    const into = at - (barStarts[bar] ?? 0)
    if (at > 0 && bar >= 0 && mark >= PIECE_TEMPO.min && mark <= PIECE_TEMPO.max) {
      const kept = (barTempos.get(bar) ?? []).filter((each) => (each.at ?? 0) !== into)
      barTempos.set(bar, [...kept, { tempo: mark, ...(into > 0 ? { at: into } : {}) }])
    } else leave('tempos')
  }
  const meterStarts = sections.map((_, i) =>
    sections.slice(0, i).reduce((sum, each) => sum + each.bars, 0),
  )
  const bars = sections.flatMap((section, i) => {
    const changed = section.meter !== (sections[i - 1]?.meter ?? meter)
    const first = meterStarts[i] ?? 0
    return Array.from({ length: section.bars }, (_, at): DraftBar => {
      const tempoChanges = barTempos.get(first + at)
      return {
        ticks: barTicksIn(section, at),
        chords: chordsOf(barStarts[first + at] ?? 0, barTicksIn(section, at)),
        ...keyChangeAt(first + at),
        ...(at === 0 && changed ? { meterChange: { meter: section.meter } } : {}),
        ...(tempoChanges ? { tempoChanges } : {}),
        ...(i === sections.length - 1 && at === section.bars - 1
          ? { barline: 'final' as const }
          : {}),
      }
    })
  })
  const named = new Map<number, string>()
  for (const { tick, text } of file.markers) {
    if (text === '') continue
    const bar = barStarts.findIndex((start) => isNear(start, tickOf(tick)))
    if (bar < 0 || named.has(bar)) leave('words')
    else named.set(bar, text)
  }
  const sectionStarts = [...new Set([...meterStarts, ...named.keys()])].sort((a, b) => a - b)
  const markAt = (bar: number): SectionMark =>
    named.size === 0
      ? { kind: 'verse' }
      : sectionMarkOf(
          [...named].filter(([at]) => at <= bar).sort(([a], [b]) => b - a)[0]?.[1] ?? '',
        )

  const words = wordsOnNotes(
    file.lyrics,
    [
      { place: 'rh', tracks: [...rh, ...split].map(({ track }) => track), notes: handNotes.rh },
      ...single.map(({ part }, place) => ({
        place,
        tracks: [part.track],
        notes: staffNotes[place] ?? [],
      })),
    ],
    tickOf,
  )
  leave('words', words.missed)
  const sung = (n: PlacedNote): PlacedNote => {
    const lyrics = words.on.get(n)
    return lyrics ? { ...n, lyrics } : n
  }

  const tempo = keptTempo(beats)
  if (tempo !== beats) leave('tempo')
  const draft: Draft = {
    notation: {},
    layouts: {},
    key: barKeys[0] ?? key,
    meter,
    tempo: Math.round(tempo * TICKS_PER_BEAT) / TICKS_PER_BEAT,
    pattern: defaultPattern('song'),
    sections: sectionStarts.map((start, i) => {
      const inSection = bars.slice(start, sectionStarts[i + 1])
      return {
        mark: markAt(start),
        systems: Array.from(
          { length: Math.ceil(inSection.length / BARS_PER_SYSTEM.standard) },
          (_, i) =>
            inSection.slice(i * BARS_PER_SYSTEM.standard, (i + 1) * BARS_PER_SYSTEM.standard),
        ),
      }
    }),
    staves: single.map(({ part, notes }, i) => ({
      ...(part.name ? { name: part.name.slice(0, 40) } : {}),
      clef:
        notes.length > 0 && notes.reduce((s, n) => s + n.midi, 0) / notes.length < BASS_BELOW
          ? 'bass'
          : 'treble',
      notes: (staffNotes[i] ?? []).map(sung),
    })),
    leadSheet: rh.length + lh.length + split.length === 0 && single.length > 0,
    lyricsOn: words.place ?? 'rh',
    hands: { rh: handNotes.rh.map(sung), lh: handNotes.lh },
    spans: [],
    rests: [],
    pedal: pedalOf([...rh, ...lh, ...split], msPerTick, beats, meter, (tick) =>
      Math.min(length, place(tick)),
    ),
  }
  const song = readSharedSong({ ...writeDraft(draft), title })
  if (!song) return { ok: false, problem: 'broken' }
  return { ok: true, song, leftOut }
}

interface Section {
  readonly meter: Meter
  readonly bars: number
  readonly barLength?: Tick
  readonly firstTicks?: Tick
  readonly lastTicks?: Tick
}

const fullBar = (section: Pick<Section, 'meter' | 'barLength'>): Tick =>
  section.barLength ?? barTicks(section.meter)

const barTicksIn = (section: Section, bar: number): Tick =>
  (bar === 0 ? section.firstTicks : undefined) ??
  (bar === section.bars - 1 ? section.lastTicks : undefined) ??
  fullBar(section)

const ticksBefore = (section: Section, bar: number): Tick =>
  bar === 0 ? 0 : barTicksIn(section, 0) + (bar - 1) * fullBar(section)

const sectionTicks = (section: Section): Tick =>
  ticksBefore(section, section.bars - 1) + barTicksIn(section, section.bars - 1)

const withUpbeat = (
  [first, ...others]: readonly Section[],
  firstTicks: Tick | undefined,
): Section[] =>
  first ? [firstTicks ? { ...first, bars: first.bars + 1, firstTicks } : first, ...others] : []

const quartersOf = (time: MidiFile['times'][number]) => (time.count * 4) / time.unit

type Times = MidiFile['times']

function withBarsJoined(times: Times, division: number): Times {
  const [short, lasting] = times
  if (!short || !lasting) return times
  const same = (a: Times[number], b: Times[number]) => a.count === b.count && a.unit === b.unit
  const joined: Times[number][] = []
  for (let i = 0; i < times.length; i += 1) {
    const [time, next, after] = times.slice(i, i + 3)
    if (!time) continue
    const halves =
      i > 1 &&
      next !== undefined &&
      same(next, short) &&
      quartersOf(time) + quartersOf(short) === quartersOf(lasting) &&
      next.tick === time.tick + quartersOf(time) * division &&
      (after === undefined || after.tick === next.tick + quartersOf(next) * division)
    if (halves) i += 1
    else joined.push(time)
  }
  return joined
}

function completesUpbeat(times: Times, division: number, upbeat: number, lastOff: number): boolean {
  const [before, closing] = times.slice(-2)
  return (
    times.length > 2 &&
    before !== undefined &&
    closing !== undefined &&
    quartersOf(closing) + upbeat === quartersOf(before) &&
    lastOff <= closing.tick + quartersOf(closing) * division
  )
}

function upbeatOf(times: Times, division: number) {
  const [first, second] = times
  if (!first || !second) return undefined
  const later = withBarsJoined(times, division).slice(2)
  const [short, lasting] = [meterOf(first.count, first.unit), meterOf(second.count, second.unit)]
  const opens =
    short !== undefined &&
    lasting !== undefined &&
    quartersOf(first) < quartersOf(second) &&
    second.tick === quartersOf(first) * division &&
    !later.some((time) => time.count === first.count && time.unit === first.unit)
  return opens ? quartersOf(first) : undefined
}

interface BarStart {
  readonly quarter: number
  readonly tick: Tick
  readonly meter: Meter
  readonly barLength?: Tick
}

const lengthOf = (start: BarStart): { barLength?: Tick } =>
  start.barLength === undefined ? {} : { barLength: start.barLength }

const ticksPerQuarter = (meter: Meter): number =>
  beatIsDotted(meter) ? (TICKS_PER_BEAT * 2) / 3 : TICKS_PER_BEAT

function barMap(
  times: readonly { readonly tick: number; readonly count: number; readonly unit: number }[],
  division: number,
  meter: Meter,
  inBeat: (meter: Meter) => Meter,
  upbeat = 0,
): {
  sections: Section[]
  last: BarStart
  unread: number
  placeOf: (quarters: number) => Tick
} {
  const sections: Section[] = []
  const starts: BarStart[] = [
    { quarter: upbeat, tick: Math.round(upbeat * ticksPerQuarter(meter)), meter },
  ]
  let unread = 0
  for (const time of times) {
    const written = meterOf(time.count, time.unit)
    const next = written && inBeat(written)
    const from = starts[starts.length - 1]
    if (!from) continue
    const quarters = (time.count * 4) / time.unit
    const odd = next ? undefined : Math.round(quarters * ticksPerQuarter(from.meter))
    if (next === from.meter && from.barLength === undefined) continue
    if (!next && odd === from.barLength) continue
    const quarter = time.tick / division
    const bars = (quarter - from.quarter) / (fullBar(from) / ticksPerQuarter(from.meter))
    if ((!next && !(odd && odd > 0)) || bars < 0) {
      unread += 1
      continue
    }
    const whole = Math.floor(bars + 1e-9)
    const rest = Math.round((bars - whole) * fullBar(from))
    const section: Section =
      rest > 0
        ? { meter: from.meter, ...lengthOf(from), bars: whole + 1, lastTicks: rest }
        : { meter: from.meter, ...lengthOf(from), bars: whole }
    if (section.bars > 0) sections.push(section)
    starts.push({
      quarter,
      tick: from.tick + (section.bars > 0 ? sectionTicks(section) : 0),
      meter: next ?? from.meter,
      ...(odd ? { barLength: odd } : {}),
    })
  }
  const placeOf = (quarters: number): Tick => {
    const from = starts.findLast((start) => start.quarter <= quarters) ?? starts[0]
    return from
      ? Math.round(from.tick + (quarters - from.quarter) * ticksPerQuarter(from.meter))
      : 0
  }
  return { sections, last: starts.at(-1) ?? { quarter: 0, tick: 0, meter }, unread, placeOf }
}

function pedalOf(
  parts: readonly MidiPart[],
  msPerTick: number,
  beats: number,
  meter: Meter,
  place: (tick: Tick) => Tick,
): PedalEvent[] {
  const step = ticksOf({ value: 16, dots: 0 }, meter)
  const toTick = (fileTick: number) =>
    place(Math.round((((fileTick * msPerTick) / 60_000) * beats * TICKS_PER_BEAT) / step) * step)
  return pedalLine(
    parts
      .flatMap((part) => soundedPresses(part.pedals, part.notes))
      .flatMap((press): PedalEvent[] => [
        { tick: toTick(press.down), kind: 'down' },
        { tick: toTick(press.up), kind: 'up' },
      ]),
  )
}
