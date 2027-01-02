import type { InBothLanguages, Language } from '../theory/language'
import {
  transposeChord,
  beatsPerBar,
  beatsToTicks,
  C_MAJOR,
  keysOfChords,
  numeralChord,
  randomProgression,
  transposedKey,
  type Chord,
  type Key,
  type Meter,
  type Tick,
} from '@piano/music'
import sectionKindRows from './data/section-kinds.json'
import type { Chart, ChartBar, ChartSection } from './types'

export type SectionKind = string

interface SectionKindEntry {
  readonly id: SectionKind
  readonly name: InBothLanguages
  readonly words: readonly string[]
  readonly song?: boolean
  readonly sheet?: boolean
}

const KIND_ROWS: readonly SectionKindEntry[] = sectionKindRows

export const SECTION_KINDS: readonly SectionKind[] = KIND_ROWS.map((row) => row.id)
export const SONG_SECTION_KINDS: readonly SectionKind[] = KIND_ROWS.filter((row) => row.song).map(
  (row) => row.id,
)
export const SHEET_SECTION_KINDS: readonly SectionKind[] = KIND_ROWS.filter((row) => row.sheet).map(
  (row) => row.id,
)

export const isSectionKind = (value: unknown): value is SectionKind =>
  SECTION_KINDS.some((kind) => kind === value)
export const isSheetSectionKind = (value: unknown): value is SectionKind =>
  SHEET_SECTION_KINDS.some((kind) => kind === value)

function kindRow(kind: SectionKind) {
  const row = KIND_ROWS.find((each) => each.id === kind)
  if (!row) throw new Error(`No section kind "${kind}"`)
  return row
}

export const sectionKindName = (kind: SectionKind, locale: Language): string =>
  kindRow(kind).name[locale]

const BY_WORD = new Map(
  KIND_ROWS.flatMap((row) => row.words.map((word) => [word, row.id] as const)),
)

const BY_JOINED_WORD = new Map([...BY_WORD].map(([word, kind]) => [word.replaceAll('-', ''), kind]))

export function sectionKindNamed(
  name: string,
  among: readonly SectionKind[] = SECTION_KINDS,
): SectionKind | undefined {
  const words = name
    .trim()
    .toLowerCase()
    .replace(/[\s-]*\d+$/, '')
  const kind =
    BY_JOINED_WORD.get(words.replaceAll(/[\s-]/g, '')) ??
    BY_WORD.get(words.split(/[\s(:.,/-]+/)[0] ?? '')
  return kind !== undefined && among.includes(kind) ? kind : undefined
}

export const VARIATIONS = [1, 2, 3, 4] as const
export type Variation = (typeof VARIATIONS)[number]
export const isVariation = (value: unknown): value is Variation =>
  VARIATIONS.some((variation) => variation === value)

export const CHORD_BEATS = { min: 1, max: 8 } as const
export const SECTION_REPEATS = { min: 1, max: 8 } as const
export const MOST_SECTIONS = 12

export const SHEET_METERS = ['2/4', '3/4', '4/4', '6/8', '12/8'] as const satisfies readonly Meter[]
export type SheetMeter = (typeof SHEET_METERS)[number]
export const isSheetMeter = (value: unknown): value is SheetMeter =>
  SHEET_METERS.some((meter) => meter === value)

export interface SheetChord {
  readonly chord: Chord
  readonly beats: number
}
interface ChordBar {
  readonly chords: readonly SheetChord[]
}
export const ARRANGER_NUMBERS = [1, 2, 3] as const
export type ArrangerNumber = (typeof ARRANGER_NUMBERS)[number]
export const MAINS = ['A', 'B', 'C', 'D'] as const
export type Main = (typeof MAINS)[number]
const INTOS = ['fill', 'break'] as const
export type Into = (typeof INTOS)[number]
export interface SectionMarks {
  readonly intro: ArrangerNumber | null
  readonly mains: readonly (Main | null)[]
  readonly into: Into | null
  readonly ending: ArrangerNumber | null
}
export const NO_MARKS: SectionMarks = { intro: null, mains: [], into: null, ending: null }
export const isArrangerNumber = (value: unknown): value is ArrangerNumber =>
  ARRANGER_NUMBERS.some((number) => number === value)
export const isMain = (value: unknown): value is Main => MAINS.some((main) => main === value)
export const isInto = (value: unknown): value is Into => INTOS.some((into) => into === value)

export interface SheetSection {
  readonly kind: SectionKind
  readonly repeats: number
  readonly variation: Variation
  readonly marks: SectionMarks
  readonly bars: readonly ChordBar[]
}

export const sectionChords = (section: SheetSection): SheetChord[] =>
  section.bars.flatMap((bar) => bar.chords)

const writtenBeats = (bar: ChordBar): number =>
  bar.chords.reduce((sum, { beats }) => sum + beats, 0)
export interface ChordSheet {
  readonly key: Key
  readonly meter: SheetMeter
  readonly sections: readonly SheetSection[]
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Math.round(value)))
const clampBeats = (beats: number) => clamp(beats, CHORD_BEATS.min, CHORD_BEATS.max)

const emptySection = (kind: SectionKind = 'verse'): SheetSection => ({
  kind,
  repeats: 1,
  variation: 1,
  marks: NO_MARKS,
  bars: [],
})

export const emptySheet = (): ChordSheet => ({
  key: C_MAJOR,
  meter: '4/4',
  sections: [emptySection()],
})

export function lineSheet(chords: readonly Chord[], key: Key, meter: SheetMeter): ChordSheet {
  return addSection({ key, meter, sections: [] }, chords)
}

function placeOf(section: SheetSection, index: number): { bar: number; at: number } | null {
  let left = index
  for (let bar = 0; bar < section.bars.length; bar++) {
    const count = section.bars[bar]?.chords.length ?? 0
    if (left < count) return { bar, at: left }
    left -= count
  }
  return null
}
const withBars = (section: SheetSection, bars: readonly ChordBar[]): SheetSection => ({
  ...section,
  bars: bars.filter((bar) => bar.chords.length > 0),
})
const changedBar = (
  section: SheetSection,
  bar: number,
  change: (chords: SheetChord[]) => SheetChord[],
): SheetSection =>
  withBars(
    section,
    section.bars.map((each, i) => (i === bar ? { chords: change([...each.chords]) } : each)),
  )

interface BarPiece {
  readonly chord: number
  readonly from: number
  readonly beats: number
}
interface SheetBar {
  readonly pieces: readonly BarPiece[]
  readonly beats: number
  readonly wrong: boolean
}

export function sectionBars(section: SheetSection, meter: Meter): SheetBar[] {
  const perBar = beatsPerBar(meter)
  let index = 0
  return section.bars.map((bar) => {
    let from = 0
    const pieces = bar.chords.map(({ beats }) => {
      const piece = { chord: index++, from, beats }
      from += beats
      return piece
    })
    return { pieces, beats: from, wrong: from !== perBar }
  })
}

const barCount = (section: SheetSection): number => section.bars.length

export function resizeChord(section: SheetSection, index: number, beats: number): SheetSection {
  const place = placeOf(section, index)
  if (!place) return section
  return changedBar(section, place.bar, (chords) =>
    chords.map((each, i) => (i === place.at ? { ...each, beats: clampBeats(beats) } : each)),
  )
}

export function setChord(section: SheetSection, index: number, chord: Chord): SheetSection {
  const place = placeOf(section, index)
  if (!place) return section
  return changedBar(section, place.bar, (chords) =>
    chords.map((each, i) => (i === place.at ? { ...each, chord } : each)),
  )
}

export function insertChord(
  section: SheetSection,
  at: number,
  chord: Chord,
  meter: Meter,
): SheetSection {
  const perBar = beatsPerBar(meter)
  const whole = { chords: [{ chord, beats: clampBeats(perBar) }] }
  const place = placeOf(section, at)
  if (!place) {
    const last = section.bars.at(-1)
    const left = last ? perBar - writtenBeats(last) : 0
    if (left <= 0) return withBars(section, [...section.bars, whole])
    return changedBar(section, section.bars.length - 1, (chords) => [
      ...chords,
      { chord, beats: left },
    ])
  }
  const held = section.bars[place.bar]?.chords ?? []
  if (place.at === 0 || held.length >= perBar)
    return withBars(section, section.bars.toSpliced(place.bar, 0, whole))
  return changedBar(section, place.bar, (chords) => {
    const beats = writtenBeats({ chords }) / chords.length
    const joined = chords.toSpliced(place.at, 0, { chord, beats })
    const shares = sharedBeats(joined, perBar)
    return joined.map((each, i) => ({ ...each, beats: shares[i] ?? each.beats }))
  })
}
export function duplicateChord(section: SheetSection, index: number): SheetSection {
  const place = placeOf(section, index)
  const bar = place ? section.bars[place.bar] : undefined
  const chord = bar?.chords[place?.at ?? 0]
  if (!place || !bar || !chord) return section
  if (bar.chords.length === 1) {
    const bars = [...section.bars]
    bars.splice(place.bar + 1, 0, { chords: [chord] })
    return withBars(section, bars)
  }
  return changedBar(section, place.bar, (chords) => {
    chords.splice(place.at + 1, 0, chord)
    return chords
  })
}

export function removeChord(section: SheetSection, index: number): SheetSection {
  const place = placeOf(section, index)
  if (!place) return section
  return changedBar(section, place.bar, (chords) => chords.filter((_, i) => i !== place.at))
}

function takeChord(
  section: SheetSection,
  index: number,
): { chord: SheetChord; alone: boolean; rest: SheetSection } | null {
  const place = placeOf(section, index)
  const bar = place ? section.bars[place.bar] : undefined
  const chord = bar?.chords[place?.at ?? 0]
  if (!place || !bar || !chord) return null
  return { chord, alone: bar.chords.length === 1, rest: removeChord(section, index) }
}

interface Landed {
  readonly section: SheetSection
  readonly index: number
}

const chordsBefore = (section: SheetSection, bar: number): number =>
  section.bars.slice(0, bar).reduce((count, { chords }) => count + chords.length, 0)

function putChord(
  section: SheetSection,
  to: number,
  { chord, alone }: { chord: SheetChord; alone: boolean },
  onward: boolean,
): Landed {
  const past = onward ? 1 : 0
  const place = placeOf(section, to - past)
  const last = section.bars.length - 1
  if (!place && !alone && last >= 0)
    return {
      section: changedBar(section, last, (chords) => [...chords, chord]),
      index: chordsBefore(section, last + 1),
    }
  if (place && !alone)
    return {
      section: changedBar(section, place.bar, (chords) =>
        chords.toSpliced(place.at + past, 0, chord),
      ),
      index: to,
    }
  const bar = place ? place.bar + past : last + 1
  return {
    section: withBars(section, section.bars.toSpliced(bar, 0, { chords: [chord] })),
    index: chordsBefore(section, bar),
  }
}

export const withSection = (
  sheet: ChordSheet,
  index: number,
  change: (section: SheetSection) => SheetSection,
): ChordSheet => ({
  ...sheet,
  sections: sheet.sections.map((section, i) => (i === index ? change(section) : section)),
})

export const randomSheet = (sheet: ChordSheet, random: () => number): ChordSheet => ({
  ...sheet,
  sections: sheet.sections.map((section) => ({
    ...section,
    bars: randomProgression(sheet.key, barCount(section) || 4, random).map((numeral) => ({
      chords: [
        { chord: numeralChord(numeral, sheet.key, 'triads'), beats: beatsPerBar(sheet.meter) },
      ],
    })),
  })),
})

const barsOf = (chords: readonly Chord[], meter: SheetMeter): readonly ChordBar[] =>
  chords.map((chord) => ({ chords: [{ chord, beats: beatsPerBar(meter) }] }))

export function addSection(sheet: ChordSheet, chords: readonly Chord[] = []): ChordSheet {
  const last = sheet.sections.at(-1)
  const bars = barsOf(chords, sheet.meter)
  if (last && bars.length > 0 && last.bars.length === 0)
    return { ...sheet, sections: [...sheet.sections.slice(0, -1), { ...last, bars }] }
  if (sheet.sections.length >= MOST_SECTIONS) return sheet
  const next = last?.kind === 'verse' ? 'chorus' : 'verse'
  return { ...sheet, sections: [...sheet.sections, { ...emptySection(next), bars }] }
}

export function duplicateSection(sheet: ChordSheet, index: number): ChordSheet {
  const section = sheet.sections[index]
  if (!section || sheet.sections.length >= MOST_SECTIONS) return sheet
  const sections = [...sheet.sections]
  sections.splice(index + 1, 0, section)
  return { ...sheet, sections }
}

export function removeSection(sheet: ChordSheet, index: number): ChordSheet {
  if (sheet.sections.length === 1) return { ...sheet, sections: [emptySection()] }
  return { ...sheet, sections: sheet.sections.filter((_, i) => i !== index) }
}

export function moveSection(sheet: ChordSheet, from: number, to: number): ChordSheet {
  const sections = [...sheet.sections]
  const [moved] = sections.splice(from, 1)
  if (!moved) return sheet
  sections.splice(clamp(to, 0, sections.length), 0, moved)
  return { ...sheet, sections }
}

export interface ChordPlace {
  readonly section: number
  readonly index: number
}

export function moveChordAcross(
  sheet: ChordSheet,
  from: ChordPlace,
  to: ChordPlace,
): { readonly sheet: ChordSheet; readonly place: ChordPlace } {
  const source = sheet.sections[from.section]
  const taken = source ? takeChord(source, from.index) : null
  const within = from.section === to.section
  if (!taken || (within && from.index === to.index)) return { sheet, place: from }
  const out = withSection(sheet, from.section, () => taken.rest)
  const target = out.sections[to.section]
  if (!target) return { sheet, place: from }
  const { section, index } = putChord(target, to.index, taken, within && to.index > from.index)
  return {
    sheet: withSection(out, to.section, () => section),
    place: { section: to.section, index },
  }
}

export const eachChord = (
  section: SheetSection,
  change: (chord: SheetChord) => SheetChord,
): SheetSection => ({
  ...section,
  bars: section.bars.map((bar) => ({ chords: bar.chords.map(change) })),
})

function sharedBeats(chords: readonly SheetChord[], total: number): number[] {
  const written = writtenBeats({ chords })
  const shares = chords.map((): number => CHORD_BEATS.min)
  const short = (at: number) => ((chords[at]?.beats ?? 0) * total) / written - (shares[at] ?? 0)
  for (let left = total - shares.length; left > 0; left -= 1) {
    const shortest = shares.reduce((most, _, at) => (short(at) > short(most) ? at : most), 0)
    shares[shortest] = (shares[shortest] ?? 0) + 1
  }
  return shares
}

export function relayMeter(sheet: ChordSheet, meter: SheetMeter): ChordSheet {
  const from = beatsPerBar(sheet.meter)
  const to = beatsPerBar(meter)
  const relaid = (bar: ChordBar): ChordBar => {
    const written = writtenBeats(bar)
    const bars = written / from
    const filled = written / to
    const crowded = bar.chords.length > Math.min(bars * to, filled * from)
    if (!Number.isInteger(bars) || (crowded && Number.isInteger(filled))) return bar
    const beats = sharedBeats(bar.chords, bars * to)
    return {
      chords: bar.chords.map((each, at) => ({
        ...each,
        beats: clampBeats(beats[at] ?? each.beats),
      })),
    }
  }
  return {
    ...sheet,
    meter,
    sections: sheet.sections.map((section) => ({ ...section, bars: section.bars.map(relaid) })),
  }
}

export function transposeSection(section: SheetSection, semitones: number): SheetSection {
  const from = keysOfChords(sectionChords(section).map(({ chord }) => chord))[0]?.key
  if (!from) return section
  const to = transposedKey(from, semitones)
  return eachChord(section, (each) => ({
    ...each,
    chord: transposeChord(each.chord, from.tonic, to.tonic),
  }))
}

export function transposeSheet(sheet: ChordSheet, semitones: number): ChordSheet {
  if (semitones === 0) return sheet
  const key = transposedKey(sheet.key, semitones)
  return {
    ...sheet,
    key,
    sections: sheet.sections.map((section) =>
      eachChord(section, (each) => ({
        ...each,
        chord: transposeChord(each.chord, sheet.key.tonic, key.tonic),
      })),
    ),
  }
}

interface PlayedChord {
  readonly chord: Chord
  readonly index: number
  readonly from: number
  readonly beats: number
}
export interface PlayedBar {
  readonly section: number
  readonly repeat: number
  readonly bar: number
  readonly startTick: Tick
  readonly beats: number
  readonly chords: readonly PlayedChord[]
  readonly sectionStart: boolean
  readonly fill: boolean
}

export function playedBars(sheet: ChordSheet): PlayedBar[] {
  const played: PlayedBar[] = []
  let tick = 0
  sheet.sections.forEach((section, index) => {
    const bars = sectionBars(section, sheet.meter)
    const chords = sectionChords(section)
    for (let repeat = 0; repeat < section.repeats; repeat++)
      bars.forEach((bar, at) => {
        played.push({
          section: index,
          repeat,
          bar: at,
          startTick: tick,
          beats: bar.beats,
          chords: bar.pieces.flatMap((piece): PlayedChord[] => {
            const chord = chords[piece.chord]
            return chord
              ? [{ chord: chord.chord, index: piece.chord, from: piece.from, beats: piece.beats }]
              : []
          }),
          sectionStart: repeat === 0 && at === 0,
          fill: repeat === section.repeats - 1 && at === bars.length - 1,
        })
        tick += beatsToTicks(bar.beats)
      })
  })
  return played
}

export const writtenOrder = (sheet: ChordSheet): PlayedBar[] =>
  playedBars({ ...sheet, sections: sheet.sections.map((section) => ({ ...section, repeats: 1 })) })

export function sheetToChart(
  sheet: ChordSheet,
  bars: readonly PlayedBar[] = playedBars(sheet),
): Chart {
  const rounds = new Map<string, ChartBar[]>()
  for (const bar of bars) {
    const round = `${bar.section}.${bar.repeat}`
    rounds.set(round, [
      ...(rounds.get(round) ?? []),
      { beats: bar.beats, chords: bar.chords.map(({ chord, beats }) => ({ ...chord, beats })) },
    ])
  }
  const sections = [...rounds.values()].map((bars): ChartSection => ({
    systems: Array.from({ length: Math.ceil(bars.length / 4) }, (_, line) =>
      bars.slice(line * 4, line * 4 + 4),
    ),
  }))
  return { key: sheet.key, meter: sheet.meter, sections }
}

function joinShort(bars: readonly ChordBar[], perBar: number): ChordBar[] {
  const joined: ChordBar[] = []
  let run: SheetChord[] = []
  const length = (chords: readonly SheetChord[]) =>
    chords.reduce((sum, each) => sum + each.beats, 0)
  const flush = () => {
    if (run.length > 0) joined.push({ chords: run })
    run = []
  }
  for (const bar of bars) {
    const beats = length(bar.chords)
    if (beats >= perBar || length(run) + beats > perBar) flush()
    if (beats >= perBar) joined.push(bar)
    else run = [...run, ...bar.chords]
    if (length(run) === perBar) flush()
  }
  flush()
  return joined
}

const pickup = (bars: readonly { readonly beats: number }[], perBar: number): boolean =>
  bars.length > 1 && (bars[0]?.beats ?? perBar) < perBar

export function chartToSheet(chart: Chart, kinds: readonly SectionKind[]): ChordSheet | null {
  const meter = SHEET_METERS.find((each) => each === chart.meter)
  if (!meter) return null
  const perBar = beatsPerBar(meter)
  const written = chart.sections.slice(0, MOST_SECTIONS)
  let held: Chord | null = null
  const sections = written.map((section, index): SheetSection => {
    const systems = section.systems.flat()
    const bars = systems.map((bar, place): ChordBar => {
      const ending = index === written.length - 1 && place === systems.length - 1
      const length = Math.max(
        CHORD_BEATS.min,
        Math.round(ending ? Math.max(bar.beats, perBar) : bar.beats),
      )
      let from = 0
      const starts = bar.chords.map((each) => {
        const at = Math.min(length, Math.round(from))
        from += each.beats
        return at
      })
      const chords = bar.chords.flatMap((each, at): SheetChord[] => {
        const start = at === 0 ? 0 : (starts[at] ?? 0)
        const beats = (starts[at + 1] ?? length) - start
        const { beats: _beats, method: _method, look: _look, words: _words, ...chord } = each
        held = chord
        return beats > 0 ? [{ chord, beats: clampBeats(beats) }] : []
      })
      if (chords.length > 0) return { chords }
      return held ? { chords: [{ chord: held, beats: clampBeats(length) }] } : { chords: [] }
    })
    return {
      kind: kinds[index] ?? 'verse',
      repeats: 1,
      variation: 1,
      marks: NO_MARKS,
      bars: joinShort(
        (index === 0 && pickup(systems, perBar) ? bars.slice(1) : bars).filter(
          (bar) => bar.chords.length > 0,
        ),
        perBar,
      ),
    }
  })
  const sheet = { key: chart.key, meter, sections: sections.filter((each) => each.bars.length > 0) }
  return sheet.sections.length > 0 ? sheet : null
}
