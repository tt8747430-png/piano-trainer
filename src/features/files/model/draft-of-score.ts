import { defaultPattern, type PatternId } from '@/entities/pattern'
import {
  tempoUpTo,
  type HandId,
  type LyricsStaff,
  type Draft,
  type DraftBar,
  type SectionMark,
  type DraftSection,
  type DraftStaff,
  type DraftRest,
  type DraftSpan,
  type NoteLayer,
  type Player,
  crossingTo,
  instrumentNamed,
  staffName,
  choirSplit,
  keptTempo,
} from '@/entities/piece'
import { SONG_SECTION_KINDS, sectionKindNamed, type PlacedNote } from '@piano/music/arrangement'
import {
  type ReadBar,
  type ReadNote,
  type ReadPart,
  type ReadScore,
  type ReadRest,
  type ReadSpan,
} from '@/shared/lib/musicxml'
import {
  barMarksOf,
  sameKey,
  NOTE_VOICES,
  TICKS_PER_BEAT,
  voiceField,
  type Chord,
  type ChordLook,
  type Clef,
  type Meter,
  type NoteVoice,
  type Tick,
  type MeterChange,
  voiceOf,
  type ExtraStaff,
} from '@piano/music'
import {
  BARS_PER_SYSTEM,
  isSingleStaff,
  PIANO_STAVES,
  singleStaff,
  staffPlace,
} from '@piano/music/notation'
import { readSongFileData } from './app-data'
import { keepNeededBeams } from './imported-beams'
import type { LeftCounts, LeftKind } from './left-kinds'
import { printedName } from './part-names'

const NEW_SONG_TEMPO = 90

interface Form {
  readonly sections: readonly { readonly start: number; readonly systems: readonly number[] }[]
  readonly marks: readonly SectionMark[]
}

function formOf(score: ReadScore): {
  form: Form
  pattern: PatternId
  methods: Map<string, string>
  drawnApart?: Readonly<Record<HandId, readonly number[]>>
} {
  const data = readSongFileData(score.appData)
  const total = data?.sections.reduce((sum, s) => sum + s.lines.reduce((a, b) => a + b, 0), 0)
  if (data && total === score.bars.length) {
    let start = 0
    const sections = data.sections.map((section) => {
      const at = start
      start += section.lines.reduce((a, b) => a + b, 0)
      return { start: at, systems: section.lines }
    })
    return {
      form: { sections, marks: data.sections.map((section) => section.heading) },
      pattern: data.pattern,
      methods: new Map(data.methods.map(([bar, chord, method]) => [`${bar} ${chord}`, method])),
      ...(data.drawnApart ? { drawnApart: data.drawnApart } : {}),
    }
  }
  return { form: foundForm(score), pattern: defaultPattern('song'), methods: new Map() }
}

export function sectionMarkOf(name: string): SectionMark {
  const label = name.trim()
  const kind = sectionKindNamed(label, SONG_SECTION_KINDS)
  if (kind) return { kind }
  return label === '' ? { kind: 'part', unnamed: true } : { kind: 'part', label }
}

function foundForm(score: ReadScore): Form {
  const { bars } = score
  const starts = bars.flatMap(({ rehearsal }, start) =>
    start === 0 || rehearsal ? [{ start, ...(rehearsal ? { rehearsal } : {}) }] : [],
  )
  const broken = bars.some((bar) => bar.systemStart)
  const sections = starts.map(({ start }, s) => {
    const end = starts[s + 1]?.start ?? bars.length
    const systems: number[] = []
    let count = 0
    for (let index = start; index < end; index += 1) {
      const breaks = broken ? bars[index]?.systemStart === true : count === BARS_PER_SYSTEM.standard
      if (count > 0 && breaks) {
        systems.push(count)
        count = 0
      }
      count += 1
    }
    systems.push(count)
    return { start, systems }
  })
  const marks = starts.map(({ rehearsal = '' }): SectionMark =>
    starts.length === 1 && rehearsal.trim() === '' ? { kind: 'verse' } : sectionMarkOf(rehearsal),
  )
  return { sections, marks }
}

function barChords(
  score: ReadScore,
  bar: ReadBar,
  index: number,
  methods: ReadonlyMap<string, string>,
  sounding: { chord?: Chord },
): DraftBar['chords'] {
  const inBar = score.chords.filter(
    (chord) => chord.startTick >= bar.startTick && chord.startTick < bar.startTick + bar.ticks,
  )
  const placed: { at: Tick; chord: Chord; look?: ChordLook }[] = []
  const [first] = inBar
  if (sounding.chord && (!first || first.startTick > bar.startTick))
    placed.push({ at: 0, chord: sounding.chord })
  for (const { startTick, chord, look } of inBar) {
    sounding.chord = chord ?? undefined
    if (chord) placed.push({ at: startTick - bar.startTick, chord, ...(look ? { look } : {}) })
  }
  return placed.map(({ at, chord, look }, place) => {
    const method = methods.get(`${index} ${place}`)
    return { at, chord, ...(method ? { method } : {}), ...(look ? { look } : {}) }
  })
}

const draftNote = (n: ReadNote, end: Tick): PlacedNote => ({
  midi: n.midi,
  spelled: n.spelled,
  startTick: n.startTick,
  durationTicks: Math.min(n.durationTicks, end - n.startTick),
  ...(n.finger === undefined ? {} : { finger: n.finger }),
  ...(n.courtesy ? { courtesy: n.courtesy } : {}),
  ...(n.marks ? { marks: n.marks } : {}),
  ...(n.lyrics ? { lyrics: n.lyrics } : {}),
})

const voiceNumber = (n: ReadNote) => Number(n.voice.split(':').at(-1)) || 0

const overlap = (a: ReadNote, b: ReadNote): boolean =>
  a.startTick < b.startTick + b.durationTicks && b.startTick < a.startTick + a.durationTicks

function handVoices(read: readonly ReadNote[]): ReadonlyMap<number, NoteVoice> {
  const byNumber = new Map<number, ReadNote[]>()
  for (const n of read) {
    const number = voiceNumber(n)
    byNumber.set(number, [...(byNumber.get(number) ?? []), n])
  }
  const sounding = new Map<NoteVoice, ReadNote[]>()
  const voices = new Map<number, NoteVoice>()
  const fullestFirst = [...byNumber]
    .filter(([number]) => number > 0)
    .sort(([, a], [, b]) => b.length - a.length)
  for (const [number, notes] of fullestFirst) {
    const numbered = NOTE_VOICES[(number - 1) % NOTE_VOICES.length] ?? 1
    const isFree = (voice: NoteVoice) =>
      !sounding.get(voice)?.some((other) => notes.some((n) => overlap(n, other)))
    const voice = [numbered, ...NOTE_VOICES].find(isFree) ?? numbered
    voices.set(number, voice)
    sounding.set(voice, [...(sounding.get(voice) ?? []), ...notes])
  }
  return voices
}

const APP_VOICES = 2

function inVoices(
  notes: readonly PlacedNote[],
  read: readonly ReadNote[],
  isDrawnApart: (tick: Tick) => boolean,
): PlacedNote[] {
  const voices = handVoices(read)
  return notes.map((n, i): PlacedNote => {
    const at = read[i]
    if (isDrawnApart(n.startTick)) return n
    const voice = at && voices.get(voiceNumber(at))
    return voice === undefined ? n : { ...n, ...voiceField(voice) }
  })
}

function staffVoices(
  notes: readonly PlacedNote[],
  read: readonly ReadNote[],
  { appData }: ReadScore,
): PlacedNote[] {
  const numbers = [...new Set(read.map(voiceNumber))].sort((a, b) => a - b)
  const onStaff = numbers.map((number) => (number - 1) % NOTE_VOICES.length)
  const numbered =
    (appData !== undefined || onStaff.includes(0)) && new Set(onStaff).size === numbers.length
  return notes.map((n, i) => {
    const at = read[i]
    const order = at ? numbers.indexOf(voiceNumber(at)) : 0
    const place = numbered ? (onStaff[order] ?? 0) : order
    const voice = NOTE_VOICES[Math.max(0, place) % NOTE_VOICES.length] ?? 1
    return { ...n, ...voiceField(voice) }
  })
}

interface PlacedLayer {
  readonly staff: number | undefined
  readonly layer: NoteLayer
  readonly read: readonly ReadNote[]
  readonly notes: readonly PlacedNote[]
  readonly ossia?: true
}

interface FilePlace {
  readonly staff: number
  readonly voice?: string
}

function spansOf(score: ReadScore, layers: readonly PlacedLayer[], end: Tick): DraftSpan[] {
  const placed = ({ staff, voice }: FilePlace) => {
    const on = layers.find((each) => each.staff === staff)
    const at = on?.read.findIndex((n) => n.voice === voice) ?? -1
    return on && { on, voice: on.notes[at]?.voice }
  }
  return score.spans.flatMap((read: ReadSpan): DraftSpan[] => {
    const { span } = read
    const start = placed(read)
    if (!start || span.to > end) return []
    const { on, voice } = start
    const own = {
      ...(voice ? { voice } : {}),
      layer: on.layer,
      ...(on.ossia ? { ossia: true as const } : {}),
    }
    if (span.kind === 'hairpin') return [{ ...span, ...own }]
    const stop = read.end && placed(read.end)
    const endsOn = stop && crossingTo(on.layer, stop.on.layer)
    if (!stop || (stop.on !== on && !endsOn)) return [{ ...span, ...own }]
    return [
      {
        ...span,
        ...own,
        ...(endsOn ? { endsOn } : {}),
        ...(voiceOf(stop) === voiceOf(start) ? {} : { endVoice: voiceOf(stop) }),
      },
    ]
  })
}

function restsOf(score: ReadScore, layers: readonly PlacedLayer[], end: Tick): DraftRest[] {
  return score.rests.flatMap(({ staff, voice, startTick, durationTicks, marks }: ReadRest) => {
    const on = layers.find((each) => each.staff === staff)
    if (!on || startTick >= end) return []
    const hidden = marks.hidden?.includes('rest') ?? false
    const bar = score.bars.find((each) => startTick < each.startTick + each.ticks)
    const beside = on.read.filter(
      (n) =>
        bar &&
        n.startTick < bar.startTick + bar.ticks &&
        n.startTick + n.durationTicks > bar.startTick,
    )
    const same = beside.find((n) => n.voice === voice)
    const at = same ? on.read.indexOf(same) : on.read.findIndex((n) => n.voice === voice)
    const own = on.notes[at]?.voice
    const first = same && voiceNumber(same) === Math.min(...beside.map(voiceNumber))
    if (hidden && same && !own && !first) return []
    return [{ startTick, durationTicks, marks, ...(own ? { voice: own } : {}), layer: on.layer }]
  })
}

interface PianoStaves {
  readonly rhStaff?: number | undefined
  readonly lhStaff?: number | undefined
  readonly more: readonly number[]
  readonly extras: ReadonlyMap<number, ExtraStaff>
}

function pianoStaves(score: ReadScore, part: ReadPart | undefined): PianoStaves {
  const all = part?.staves ?? []
  const comes = (staff: number) => score.staves[staff]?.shown !== undefined
  const [rhStaff, lhStaff] = all.filter((staff) => !comes(staff))
  if (rhStaff === undefined || lhStaff === undefined) {
    const [first, second, ...more] = all
    return { rhStaff: first, lhStaff: second, more, extras: new Map() }
  }
  const upper = all.indexOf(rhStaff)
  const lower = all.indexOf(lhStaff)
  const clefOf = (staff: number | undefined) =>
    staff === undefined ? undefined : score.staves[staff]?.clef
  const between = all.slice(upper + 1, lower).filter(comes)
  const beside = (staff: number): Pick<ExtraStaff, 'hand' | 'side'> => {
    const at = all.indexOf(staff)
    if (at < upper) return { hand: 'rh', side: 'above' }
    if (at > lower) return { hand: 'lh', side: 'below' }
    const nearLeft =
      between.length > 1
        ? staff !== between[0]
        : clefOf(staff) === clefOf(lhStaff) && clefOf(staff) !== clefOf(rhStaff)
    return nearLeft ? { hand: 'lh', side: 'above' } : { hand: 'rh', side: 'below' }
  }
  const extras = new Map<number, ExtraStaff>()
  const taken = new Set<string>()
  for (const staff of all.filter(comes)) {
    const place = beside(staff)
    const key = `${place.hand} ${place.side}`
    if (taken.has(key)) continue
    taken.add(key)
    extras.set(staff, { ...place, bars: score.staves[staff]?.shown ?? [] })
  }
  const more = all.filter((staff) => staff !== rhStaff && staff !== lhStaff && !extras.has(staff))
  return { rhStaff, lhStaff, more, extras }
}

const isKeyboardPart = (score: ReadScore, part: ReadPart): boolean =>
  part.staves.length === 2 &&
  part.instruments === undefined &&
  instrumentNamed(part.name) !== 'voice' &&
  !score.notes.some((n) => part.staves.includes(n.staff) && n.lyrics?.some(Boolean))

function keyboardPlayers(
  score: ReadScore,
  single: readonly number[],
  pianoPart: ReadPart | undefined,
): Player[] {
  const others = score.parts.flatMap((part): Player[] => {
    const places = part.staves.map((staff) => single.indexOf(staff))
    const [place] = places
    if (part === pianoPart || place === undefined || places.includes(-1)) return []
    if (!isKeyboardPart(score, part)) return []
    const name = staffName(printedName(part) ?? '')
    return [
      {
        id: `staff${place}`,
        ...(name ? { name } : {}),
        kind: 'solo',
        instruments: [{ instrument: instrumentNamed(part.name), staves: places.map(singleStaff) }],
      },
    ]
  })
  const own = staffName((pianoPart && printedName(pianoPart)) ?? '')
  if (others.length === 0 || !own) return others
  const piano: Player = {
    id: 'piano',
    name: own,
    kind: 'solo',
    instruments: [{ instrument: 'piano', staves: PIANO_STAVES }],
    chords: true,
  }
  return [...others, piano]
}

function playersOfParts(score: ReadScore, single: readonly number[]): Player[] {
  return score.parts.flatMap((part): Player[] => {
    const instruments = (part.instruments ?? []).flatMap((held) => {
      const staves = held.staves.flatMap((staff) => {
        const place = single.indexOf(staff)
        return place < 0 ? [] : [singleStaff(place)]
      })
      const name = staves.length > 1 ? staffName(held.name) : undefined
      return staves.length > 0
        ? [{ instrument: instrumentNamed(held.name), staves, ...(name ? { name } : {}) }]
        : []
    })
    const [first] = instruments
    const [opening] = first?.staves ?? []
    if (opening === undefined || instruments.length < 2) return []
    const name = part.name === undefined ? undefined : staffName(part.name)
    return [
      {
        id: `staff${isSingleStaff(opening) ? staffPlace(opening) : 0}`,
        ...(name ? { name } : {}),
        kind: 'solo',
        instruments,
      },
    ]
  })
}

const hasPianoClefs = (score: ReadScore, { staves: [upper, lower] }: ReadPart): boolean =>
  upper !== undefined &&
  lower !== undefined &&
  score.staves[upper]?.clef === 'treble' &&
  score.staves[lower]?.clef === 'bass'

const isVoicePart = (score: ReadScore, part: ReadPart): boolean =>
  instrumentNamed(part.name) === 'voice' && !hasPianoClefs(score, part)

function pianoPartOf(score: ReadScore): ReadPart | undefined {
  const several = score.parts.filter(
    (part) => part.staves.length >= 2 && part.instruments === undefined,
  )
  const named = (instrument: 'piano' | 'organ') =>
    several.findLast((part) => instrumentNamed(part.name) === instrument)
  return (
    named('piano') ??
    named('organ') ??
    several.findLast((part) => hasPianoClefs(score, part)) ??
    several.findLast((part) => instrumentNamed(part.name) !== 'voice')
  )
}

export function draftOfScore(score: ReadScore): { draft: Draft; leftOut: LeftCounts } {
  const leftOut: Partial<Record<LeftKind, number>> = { ...score.leftOut }
  const { form, pattern, methods, drawnApart } = formOf(score)
  const barAt = (tick: Tick) =>
    score.bars.findIndex((bar) => tick >= bar.startTick && tick < bar.startTick + bar.ticks)
  const pianoPart = pianoPartOf(score)
  const { rhStaff, lhStaff, more, extras } = pianoStaves(score, pianoPart)
  const ossiaBeside = (side: -1 | 1): number | undefined => {
    if (!pianoPart) return undefined
    const [staff, ...others] = score.parts[score.parts.indexOf(pianoPart) + side]?.staves ?? []
    return staff !== undefined && others.length === 0 && score.staves[staff]?.ossia
      ? staff
      : undefined
  }
  const ossiaStaves: readonly (readonly [HandId, number | undefined])[] = [
    ['rh', ossiaBeside(-1)],
    ['lh', ossiaBeside(1)],
  ]
  const plain = score.parts
    .flatMap((part) => (part === pianoPart ? more : part.staves))
    .filter((staff) => ossiaStaves.every(([, ossia]) => ossia !== staff))
  const single = [...plain, ...extras.keys()]
  const pianoIndex = pianoPart ? score.parts.indexOf(pianoPart) : score.parts.length
  const pianoAt = plain.filter((staff) => (score.staves[staff]?.part ?? -1) <= pianoIndex).length
  const end = score.bars.reduce((sum, bar) => sum + bar.ticks, 0)

  const sung = new Map<number, number>()
  for (const n of score.notes)
    if (n.lyrics && n.lyrics.some(Boolean)) sung.set(n.staff, (sung.get(n.staff) ?? 0) + 1)
  const singer = [...sung]
    .filter(([staff]) => single.includes(staff) || staff === rhStaff)
    .sort(([, a], [, b]) => b - a)[0]?.[0]
  const lyricsOn: LyricsStaff =
    singer !== undefined && single.includes(singer) ? single.indexOf(singer) : 'rh'

  const notesOn = (staff: number | undefined) =>
    staff === undefined ? [] : score.notes.filter((n) => n.staff === staff && n.startTick < end)
  const staves: DraftStaff[] = single.map((staff) => {
    const read = notesOn(staff)
    const placed = score.staves[staff]
    const extra = extras.get(staff)
    const part = score.parts[placed?.part ?? -1]
    const held = part?.instruments?.find((each) => each.staves.includes(staff))
    const name = held
      ? held.staves.length === 1
        ? held.name
        : undefined
      : part &&
          (part.staves.length === 1 ||
            (part !== pianoPart && (isKeyboardPart(score, part) || isVoicePart(score, part))))
        ? printedName(part)
        : undefined
    return {
      ...(name ? { name } : {}),
      ...(extra ? { extra } : {}),
      clef: placed?.clef ?? 'treble',
      ...(placed?.transposition ? { transposition: placed.transposition } : {}),
      notes: staffVoices(
        read.map((n) => draftNote(n, end)),
        read,
        score,
      ),
    }
  })

  const players = [...playersOfParts(score, single), ...keyboardPlayers(score, single, pianoPart)]

  const handClef = (staff: number | undefined, bar: ReadBar, index: number): Clef | undefined =>
    staff === undefined
      ? undefined
      : (bar.clefs?.[staff] ?? (index === 0 ? score.staves[staff]?.clef : undefined))
  let key = score.key
  let meter: Meter = score.meter
  let grouping = score.grouping?.join('+')
  const sounding: { chord?: Chord } = {}
  const sections: DraftSection[] = form.sections.map((section, s) => {
    const mark = form.marks[s] ?? { kind: 'verse' }
    let index = section.start
    const systems = section.systems.map((count) =>
      Array.from({ length: count }, (): DraftBar => {
        const bar = score.bars[index]
        const at = index
        index += 1
        if (!bar) return { ticks: 0, chords: [] }
        const rh = handClef(rhStaff, bar, at)
        const lh = handClef(lhStaff, bar, at)
        const clefs: Record<string, Clef> = {
          ...(rh && (at > 0 || rh !== 'treble') ? { rh } : {}),
          ...(lh && (at > 0 || lh !== 'bass') ? { lh } : {}),
        }
        single.forEach((staff, place) => {
          const changed = at > 0 ? bar.clefs?.[staff] : undefined
          if (changed) clefs[place] = changed
        })
        const keyChange = bar.key && !sameKey(bar.key, key) ? bar.key : undefined
        const written = bar.grouping?.join('+')
        const meterChange: MeterChange | undefined = bar.timeHidden
          ? { meter, hidden: bar.timeHidden }
          : bar.timeWith || (bar.meter && (bar.meter !== meter || written !== grouping))
            ? {
                meter: bar.meter ?? meter,
                ...(bar.timeWith ? { with: bar.timeWith } : {}),
                ...(bar.grouping ? { grouping: bar.grouping } : {}),
                ...(bar.symbol ? { symbol: bar.symbol } : {}),
              }
            : undefined
        if (keyChange) key = keyChange
        if (meterChange) {
          meter = meterChange.meter
          grouping = written
        }
        return {
          ticks: bar.ticks,
          chords: barChords(score, bar, at, methods, sounding),
          ...barMarksOf(bar),
          ...(keyChange ? { keyChange } : {}),
          ...(meterChange ? { meterChange } : {}),
          ...(Object.keys(clefs).length > 0 ? { clefs } : {}),
        }
      }),
    )
    return { mark, systems }
  })

  const tempo = score.tempo ?? NEW_SONG_TEMPO
  const kept = keptTempo(tempo)
  const opening = Math.round(kept * TICKS_PER_BEAT) / TICKS_PER_BEAT
  const tempoTo = tempoUpTo(opening, score.tempoTo)
  const stillDrawnApart = (hand: HandId, read: readonly ReadNote[]) => {
    const bars = new Set(
      drawnApart?.[hand].filter((bar) => {
        const inBar = read.filter((n) => barAt(n.startTick) === bar)
        return new Set(inBar.map(voiceNumber)).size <= APP_VOICES
      }),
    )
    return (tick: Tick) => bars.has(barAt(tick))
  }
  const rhNotes = inVoices(
    notesOn(rhStaff).map((n) => draftNote(n, end)),
    notesOn(rhStaff),
    stillDrawnApart('rh', notesOn(rhStaff)),
  )
  const lhNotes = inVoices(
    notesOn(lhStaff).map((n) => draftNote(n, end)),
    notesOn(lhStaff),
    stillDrawnApart('lh', notesOn(lhStaff)),
  )
  const placed: PlacedLayer[] = [
    { staff: rhStaff, layer: 'rh', read: notesOn(rhStaff), notes: rhNotes },
    { staff: lhStaff, layer: 'lh', read: notesOn(lhStaff), notes: lhNotes },
    ...single.map((staff, place) => ({
      staff,
      layer: singleStaff(place),
      read: notesOn(staff),
      notes: staves[place]?.notes ?? [],
    })),
  ]
  const ossias = ossiaStaves.flatMap(([layer, staff]) => {
    const read = notesOn(staff)
    const notes = staffVoices(
      read.map((n) => draftNote(n, end)),
      read,
      score,
    )
    return notes.length > 0 ? [{ staff, layer, read, notes, ossia: true as const }] : []
  })
  const spans = spansOf(score, [...placed, ...ossias], end)
  const rests = restsOf(score, placed, end)
  const draft: Draft = {
    notation: {},
    layouts: score.tempoLook ? { score: { tempoLook: score.tempoLook } } : {},
    key: score.key,
    meter: score.meter,
    ...(score.timeSymbol ? { timeSymbol: true } : {}),
    ...(score.timeHidden ? { timeHidden: true } : {}),
    ...(score.grouping ? { grouping: score.grouping } : {}),
    ...(score.tempoUnit ? { tempoUnit: score.tempoUnit } : {}),
    tempo: opening,
    ...(tempoTo === undefined ? {} : { tempoTo }),
    ...(score.tempoText ? { tempoText: score.tempoText } : {}),
    pattern,
    sections,
    staves,
    ...(pianoAt < plain.length ? { pianoAt } : {}),
    leadSheet:
      staves.length > 0 &&
      (!pianoPart || pianoPart.staves.every((staff) => score.staves[staff]?.shown?.length === 0)),
    lyricsOn,
    hands: { rh: rhNotes, lh: lhNotes },
    ...(ossias.length > 0
      ? { ossia: Object.fromEntries(ossias.map(({ layer, notes }) => [layer, notes])) }
      : {}),
    spans,
    rests,
    pedal: score.pedal.filter(({ tick }) => tick <= end),
    ...(players.length > 0 ? { players } : {}),
  }
  return { draft: choirSplit(keepNeededBeams(draft)), leftOut }
}
