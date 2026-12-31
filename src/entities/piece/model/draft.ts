import type { PlaybackOptions } from '@piano/music/arrangement'
import { singsInAnyFlow } from './flows'
import { catalogPatterns, type PatternId } from '@/entities/pattern/@x/piece'
import type { HandNote, Performance } from '@piano/music/arrangement'
import type { Syllable, ExtraStaff } from '@piano/music'
import {
  NOTE_VOICES,
  OTHER_VOICES,
  voiceOf,
  type Clef,
  type Hand,
  type BarClefs,
  HOME_CLEF,
  barMarksOf,
  beatsToTicks,
  parseKey,
  TICKS_PER_BEAT,
  type BarMarks,
  type Chord,
  type ChordLook,
  type Finger,
  type Key,
  type Meter,
  type TempoUnit,
  type Midi,
  type NoteLyrics,
  type NoteMarks,
  type PedalEvent,
  type SpelledNote,
  type Tick,
  type NoteVoice,
  type OtherVoice,
  type PartPlace,
  type PlacedRest,
  type PlacedSpan,
  type RestMarks,
  type Span,
  spanAt,
  type Courtesy,
  type Crossing,
} from '@piano/music'
import { singleStaff, staffPlace, type StaffId, type TextStyles } from '@piano/music/notation'
import {
  defaultLyricsStaff,
  hasOwnStaves,
  lyricsStaff,
  type ChartPiece,
  type FlowFocus,
  type FlowId,
  type Player,
  type PlayerGroup,
  type SongLayouts,
  type LyricsStaff,
  type StaffName,
  type Words,
  type WordsOn,
} from './types'
import { gatherLyrics, lineNotes, sungLine, writeLyrics } from './lyrics'
import { HAND_IDS, type HandId } from './parse-hands'
import { isHandLayer, type Layer, type NoteLayer, staffLayer } from './layers'
import { readMusic, type PieceMusic } from './music'
import { keyText } from './key-text'
import { markedSections, sectionToken, type SectionMark } from './section-mark'
import { writeBar } from './write-chart'
import { writeHand, writeOssia } from './write-hands'
import { writePedalLine } from './pedal-line'
import { layoutsKept } from './song-layouts'
import { writeStaff } from './write-staff'
import { savedSpan, type HandSpans, type SavedSpan, type SpanBar } from './spans'
import type { NotationRules } from './piece-layout'
import { type ScoreHeader } from './score-header'
import { arrangePiece, ownChoice } from './arrange-piece'
import { clefFor } from './clef-for'
import { barsOf, chordsAt, forcesOf, startsIn, type PlacedBar } from './timeline'

export interface DraftNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly finger?: Finger
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
  readonly voice?: OtherVoice
  readonly cross?: Crossing
  readonly courtesy?: Courtesy
}

export type DraftSpan = Span & { readonly layer: NoteLayer; readonly ossia?: true }

export interface DraftRest extends RestMarks {
  readonly layer: NoteLayer
}

const partLayer = (part: PartPlace): NoteLayer =>
  part.hand === 'staff' ? singleStaff(part.staff ?? 0) : part.hand

const layerPart = (layer: NoteLayer): PartPlace =>
  isHandLayer(layer) ? { hand: layer } : { hand: 'staff', staff: staffPlace(layer) }

function unplaced(span: PlacedSpan): Span {
  if (span.kind !== 'hairpin') {
    const { hand: _hand, staff: _staff, ...own } = span
    return own
  }
  const { hand: _hand, staff: _staff, ...own } = span
  return own
}

export function spanOf(span: DraftSpan): Span {
  if (span.kind !== 'hairpin') {
    const { layer: _layer, ossia: _ossia, ...own } = span
    return own
  }
  const { layer: _layer, ossia: _ossia, ...own } = span
  return own
}

const draftSpan = (span: PlacedSpan, ossia = false): DraftSpan => ({
  ...unplaced(span),
  layer: partLayer(span),
  ...(ossia ? { ossia: true } : {}),
})

export const placedSpan = (span: DraftSpan, shift: Tick = 0): PlacedSpan => ({
  ...spanAt(spanOf(span), span.from - shift, span.to - shift),
  ...layerPart(span.layer),
})

const draftRest = (rest: PlacedRest): DraftRest => ({
  startTick: rest.startTick,
  durationTicks: rest.durationTicks,
  marks: rest.marks,
  ...(rest.voice ? { voice: rest.voice } : {}),
  layer: partLayer(rest),
})

export const placedRest = ({ layer, ...rest }: DraftRest, shift: Tick = 0): PlacedRest => ({
  ...rest,
  startTick: rest.startTick - shift,
  ...layerPart(layer),
})

export interface DraftChord {
  readonly at: Tick
  readonly chord: Chord
  readonly method?: string
  readonly look?: ChordLook
  readonly words?: Syllable
}

export interface DraftBar extends BarMarks {
  readonly ticks: Tick
  readonly chords: readonly DraftChord[]
  readonly clefs?: BarClefs
}

export interface DraftSection {
  readonly mark: SectionMark
  readonly systems: readonly (readonly DraftBar[])[]
}

export interface DraftStaff {
  readonly name?: StaffName
  readonly clef: Clef
  readonly transposition?: number
  readonly extra?: ExtraStaff
  readonly notes: readonly DraftNote[]
  readonly rides?: true
}

export interface Splice {
  readonly at: Tick
  readonly removed: Tick
  readonly inserted: Tick
}

export interface StavesMoved {
  readonly staves: readonly (number | null)[]
}

export interface MovementSplit {
  readonly from: FlowId
  readonly to: FlowId
  readonly start: Tick
}

export type MusicMoved = Splice | StavesMoved | MovementSplit

export interface Draft {
  readonly title?: string
  readonly header?: ScoreHeader
  readonly notation: NotationRules
  readonly playback?: PlaybackOptions
  readonly players?: readonly Player[]
  readonly groups?: readonly PlayerGroup[]
  readonly layouts: SongLayouts
  readonly styles?: TextStyles
  readonly key: Key
  readonly meter: Meter
  readonly timeSymbol?: true
  readonly timeHidden?: true
  readonly grouping?: readonly number[]
  readonly tempoUnit?: TempoUnit
  readonly tempoText?: string
  readonly tempo: number
  readonly tempoTo?: number
  readonly pattern: PatternId
  readonly sections: readonly DraftSection[]
  readonly staves: readonly DraftStaff[]
  readonly leadSheet: boolean
  readonly pianoAt?: number
  readonly lyricsOn: LyricsStaff
  readonly hands: Readonly<Record<HandId, readonly DraftNote[]>>
  readonly ossia?: Readonly<Partial<Record<HandId, readonly DraftNote[]>>>
  readonly spans: readonly DraftSpan[]
  readonly rests: readonly DraftRest[]
  readonly pedal: readonly PedalEvent[]
  readonly flow?: FlowFocus
  readonly moved?: readonly MusicMoved[]
}

export const playedNote = (n: Performance['notes'][number], end: Tick): DraftNote => ({
  midi: n.midi,
  spelled: n.spelled,
  startTick: n.startTick,
  durationTicks: Math.min(n.durationTicks, end - n.startTick),
  ...(n.finger === undefined ? {} : { finger: n.finger }),
  ...(n.marks ? { marks: n.marks } : {}),
  ...(n.lyrics ? { lyrics: n.lyrics } : {}),
  ...(n.voice ? { voice: n.voice } : {}),
  ...(n.cross ? { cross: n.cross } : {}),
  ...(n.courtesy ? { courtesy: n.courtesy } : {}),
})

function performed(music: PieceMusic): Performance {
  const piece: ChartPiece = { id: 'draft', kind: 'song', title: '', ...music }
  return arrangePiece(piece, { ...ownChoice(piece), tune: true }, catalogPatterns)
}

export const byTime = (a: DraftNote, b: DraftNote): number =>
  a.startTick - b.startTick || a.midi - b.midi

const inOrder = (notes: DraftNote[]): DraftNote[] => notes.sort(byTime)

export function readDraft(music: PieceMusic): Draft {
  const key = parseKey(music.key)
  if (!key) throw new RangeError(`The music is in no key: "${music.key}"`)
  const { chart, staves } = readMusic(music)
  const hands: Record<HandId, DraftNote[]> = { rh: [], lh: [] }
  const ossia: Record<HandId, DraftNote[]> = { rh: [], lh: [] }
  const left: { readonly hand: HandId; readonly start: Tick; readonly end: Tick }[] = []
  let tick = 0
  const sections = markedSections(music.lines).map(({ mark }, s) => {
    return {
      mark,
      systems: (chart.sections[s]?.systems ?? []).map((system) =>
        system.map((bar): DraftBar => {
          const start = tick
          const ticks = beatsToTicks(bar.beats)
          tick += ticks
          let at = beatsToTicks(bar.beatsBeforeChords ?? 0)
          const chords = bar.chords.map(({ beats, method, look, words, ...chord }) => {
            const placed = {
              at,
              chord,
              ...(method ? { method } : {}),
              ...(look ? { look } : {}),
              ...(words ? { words } : {}),
            }
            at += beatsToTicks(beats)
            return placed
          })
          for (const hand of HAND_IDS) {
            const written = bar.hands?.[hand]
            if (written === undefined) left.push({ hand, start, end: start + ticks })
            for (const n of written ?? [])
              hands[hand].push({ ...n, startTick: start + n.startTick })
            for (const n of bar.ossia?.[hand] ?? [])
              ossia[hand].push({ ...n, startTick: start + n.startTick })
          }
          return {
            ticks,
            chords,
            ...barMarksOf(bar),
            ...(bar.clefs ? { clefs: bar.clefs } : {}),
          }
        }),
      ),
    }
  })
  if (left.length > 0) {
    const { notes } = performed(music)
    for (const { hand, start, end } of left) {
      for (const n of notes) {
        if (n.hand === hand && n.startTick >= start && n.startTick < end)
          hands[hand].push(playedNote(n, end))
      }
    }
  }
  const firstSystem = sections[0]?.systems[0]
  const first = firstSystem?.[0]
  if (firstSystem && first) {
    const clefs = { ...first.clefs }
    for (const hand of HAND_IDS) {
      const whole = !sections.some((section) =>
        section.systems.some((system) => system.some((bar) => bar.clefs?.[hand] !== undefined)),
      )
      const played = left.filter((each) => each.hand === hand).length === barCount(sections)
      if (!whole || !played) continue
      const clef = clefFor(hands[hand], hand === 'rh' ? 'upper' : 'lower')
      if (clef !== HOME_CLEF[hand]) clefs[hand] = clef
    }
    if (Object.keys(clefs).length > 0) firstSystem[0] = { ...first, clefs }
  }
  return {
    ...(music.title === undefined ? {} : { title: music.title }),
    ...(music.header ? { header: music.header } : {}),
    notation: music.notation ?? {},
    ...(music.playback ? { playback: music.playback } : {}),
    ...(music.players ? { players: music.players } : {}),
    ...(music.groups ? { groups: music.groups } : {}),
    layouts: music.layouts ?? {},
    ...(music.styles ? { styles: music.styles } : {}),
    key,
    meter: music.meter,
    ...(music.timeSymbol ? { timeSymbol: true } : {}),
    ...(music.timeHidden ? { timeHidden: true } : {}),
    ...(music.grouping ? { grouping: music.grouping } : {}),
    ...(music.tempoUnit ? { tempoUnit: music.tempoUnit } : {}),
    ...(music.tempoText ? { tempoText: music.tempoText } : {}),
    tempo: music.tempo,
    ...(music.tempoTo ? { tempoTo: music.tempoTo } : {}),
    pattern: music.pattern,
    sections,
    staves: (music.staves ?? []).map(({ name, transposition, extra }, place) => ({
      ...(name === undefined ? {} : { name }),
      ...(transposition ? { transposition } : {}),
      ...(extra ? { extra } : {}),
      clef: staves[place]?.clef ?? 'treble',
      notes: [...(staves[place]?.notes ?? [])],
    })),
    leadSheet: music.leadSheet === true && hasOwnStaves(music),
    ...(music.pianoAt === undefined ? {} : { pianoAt: music.pianoAt }),
    lyricsOn: lyricsStaff(music),
    hands: { rh: inOrder(hands.rh), lh: inOrder(hands.lh) },
    ...(ossia.rh.length > 0 || ossia.lh.length > 0
      ? {
          ossia: {
            ...(ossia.rh.length > 0 ? { rh: inOrder(ossia.rh) } : {}),
            ...(ossia.lh.length > 0 ? { lh: inOrder(ossia.lh) } : {}),
          },
        }
      : {}),
    spans: [
      ...(chart.spans ?? []).map((span) => draftSpan(span)),
      ...(chart.ossiaSpans ?? []).map((span) => draftSpan(span, true)),
      ...staves.flatMap((staff, place) =>
        (staff.spans ?? []).map((span) => draftSpan({ ...span, hand: 'staff', staff: place })),
      ),
    ],
    rests: [
      ...(chart.rests ?? []).map(draftRest),
      ...staves.flatMap((staff, place) =>
        (staff.rests ?? []).map((rest) => draftRest({ ...rest, hand: 'staff', staff: place })),
      ),
    ],
    pedal: [...(chart.pedal ?? [])],
    ...(music.flow ? { flow: music.flow } : {}),
  }
}

const barCount = (sections: readonly { readonly systems: readonly (readonly DraftBar[])[] }[]) =>
  sections.reduce(
    (sum, section) => sum + section.systems.reduce((n, system) => n + system.length, 0),
    0,
  )

function chartBar(bar: DraftBar) {
  const before = bar.chords[0]?.at
  return {
    ...(before ? { beatsBeforeChords: before / TICKS_PER_BEAT } : {}),
    chords: chordsAt(bar).map(({ chord, ticks, method, look, words }) => ({
      ...chord,
      beats: ticks / TICKS_PER_BEAT,
      ...(method ? { method } : {}),
      ...(look ? { look } : {}),
      ...(words ? { words } : {}),
    })),
    beats: bar.ticks / TICKS_PER_BEAT,
    ...barMarksOf(bar),
  }
}

function handBars(notes: readonly DraftNote[], bars: readonly PlacedBar[]): HandNote[][] {
  return bars.map((placed) =>
    notes
      .filter((n) => startsIn(n.startTick, placed))
      .map((n) => ({ ...n, startTick: n.startTick - placed.start })),
  )
}

export const lyricsLayer = (draft: Pick<Draft, 'lyricsOn'>): NoteLayer =>
  draft.lyricsOn === 'rh' ? 'rh' : singleStaff(draft.lyricsOn)

export function singingVoices(
  { hands, staves }: Pick<Draft, 'hands' | 'staves'>,
  staff: StaffId,
): NoteVoice[] {
  const layer = staffLayer(staff)
  const notes = isHandLayer(layer) ? hands[layer] : (staves[staffPlace(layer)]?.notes ?? [])
  return NOTE_VOICES.filter((voice) =>
    notes.some((n) => voiceOf(n) === voice && n.lyrics?.some(Boolean)),
  )
}

const tuneNotes = (draft: Draft): DraftNote[] =>
  draft.lyricsOn === 'rh'
    ? sungLine(draft.hands.rh)
    : sungLine(draft.staves[draft.lyricsOn]?.notes ?? [])

const versesOf = (line: readonly DraftNote[]): string[] => gatherLyrics(line).map(writeLyrics)

function wordsOf(draft: Draft): Words[] {
  const places: [WordsOn, readonly DraftNote[]][] = [
    ...draft.staves.map(({ notes }, place): [WordsOn, readonly DraftNote[]] => [place, notes]),
    ['rh', draft.hands.rh],
    ['lh', draft.hands.lh],
  ]
  return places.flatMap(([on, notes]) => {
    const lead = new Set(lineNotes(notes))
    const own = on === draft.lyricsOn ? [] : versesOf(sungLine(notes))
    const voiced = OTHER_VOICES.flatMap((voice): Words[] => {
      const apart = notes.some((n) => n.voice === voice && n.lyrics?.some(Boolean) && !lead.has(n))
      const verses = apart ? versesOf(sungLine(notes, voice)) : []
      return verses.length > 0 ? [{ on, voice, verses }] : []
    })
    return [...(own.length > 0 ? [{ on, verses: own }] : []), ...voiced]
  })
}

const optionalLayouts = (layouts: SongLayouts | undefined): Pick<PieceMusic, 'layouts'> =>
  layouts ? { layouts } : {}

export function writeDraft(draft: Draft): PieceMusic {
  const placed = barsOf(draft)
  const forces = forcesOf(draft)
  let written = 0
  const timeline = placed.map(({ start, bar }) => ({ startTick: start, ticks: bar.ticks }))
  const ticks = placed.map(({ bar }) => bar.ticks)
  const clefs = (hand: Hand) => placed.map(({ bar }) => bar.clefs?.[hand])
  const lyrics = gatherLyrics(tuneNotes(draft)).map(writeLyrics)
  const words = wordsOf(draft)
  const spanBars: SpanBar[] = placed.map(({ start, bar }) => ({ start, ticks: bar.ticks }))
  const spansOn = (layer: NoteLayer, ossia = false): SavedSpan[] =>
    draft.spans
      .filter((span) => span.layer === layer && (span.ossia === true) === ossia)
      .map((span) => savedSpan(spanOf(span), spanBars))
  const restsOn = (layer: NoteLayer): RestMarks[] =>
    draft.rests.filter((rest) => rest.layer === layer).map(({ layer: _layer, ...rest }) => rest)
  const staves = draft.staves.map(({ name, clef, transposition, extra, notes }, place) => {
    const spans = spansOn(singleStaff(place))
    return {
      ...(name === undefined ? {} : { name }),
      ...(transposition ? { transposition } : {}),
      ...(clef === 'treble' ? {} : { clef }),
      ...(extra ? { extra } : {}),
      notes: writeStaff(
        notes,
        timeline,
        placed.map(({ bar }) => bar.clefs?.[place]),
        restsOn(singleStaff(place)),
      ),
      ...(spans.length > 0 ? { spans } : {}),
    }
  })
  const handSpans = (ossia: boolean): HandSpans => {
    const rh = spansOn('rh', ossia)
    const lh = spansOn('lh', ossia)
    return { ...(rh.length > 0 ? { rh } : {}), ...(lh.length > 0 ? { lh } : {}) }
  }
  const handRests = (hand: HandId) =>
    placed.map((bar) =>
      restsOn(hand)
        .filter((rest) => startsIn(rest.startTick, bar))
        .map((rest) => ({ ...rest, startTick: rest.startTick - bar.start })),
    )
  const handsSpanned = handSpans(false)
  const ossiaSpanned = handSpans(true)
  return {
    ...(draft.title === undefined ? {} : { title: draft.title }),
    ...(draft.header && Object.keys(draft.header).length > 0 ? { header: draft.header } : {}),
    ...(Object.keys(draft.notation).length > 0 ? { notation: draft.notation } : {}),
    ...(draft.playback ? { playback: draft.playback } : {}),
    ...(draft.players ? { players: draft.players } : {}),
    ...(draft.groups ? { groups: draft.groups } : {}),
    ...optionalLayouts(layoutsKept(draft.layouts)),
    ...(draft.styles ? { styles: draft.styles } : {}),
    key: keyText(draft.key),
    meter: draft.meter,
    ...(draft.timeSymbol ? { timeSymbol: true } : {}),
    ...(draft.timeHidden ? { timeHidden: true } : {}),
    ...(draft.grouping ? { grouping: draft.grouping } : {}),
    ...(draft.tempoUnit ? { tempoUnit: draft.tempoUnit } : {}),
    ...(draft.tempoText ? { tempoText: draft.tempoText } : {}),
    tempo: draft.tempo,
    ...(draft.tempoTo ? { tempoTo: draft.tempoTo } : {}),
    pattern: draft.pattern,
    lines: draft.sections.flatMap((section) =>
      section.systems.map((system, l) => {
        const bars = system
          .map((bar) => writeBar(chartBar(bar), forces[written++]?.meter ?? draft.meter))
          .join(' ')
        return l === 0 ? `${sectionToken(section.mark)} ${bars}` : bars
      }),
    ),
    ...(staves.length > 0 ? { staves } : {}),
    ...(draft.leadSheet && hasOwnStaves(draft) ? { leadSheet: true } : {}),
    ...(draft.pianoAt !== undefined && draft.pianoAt < staves.length
      ? { pianoAt: draft.pianoAt }
      : {}),
    ...(lyrics.length > 0 ? { lyrics } : {}),
    ...(singsInAnyFlow(lyrics, draft.flow) && draft.lyricsOn !== defaultLyricsStaff({ staves })
      ? { lyricsOn: draft.lyricsOn }
      : {}),
    ...(words.length > 0 ? { words } : {}),
    hands: {
      rh: writeHand(handBars(draft.hands.rh, placed), ticks, clefs('rh'), handRests('rh')),
      lh: writeHand(handBars(draft.hands.lh, placed), ticks, clefs('lh'), handRests('lh')),
    },
    ...ossiaWritten(draft, placed, ticks),
    ...(Object.keys(handsSpanned).length > 0 ? { handSpans: handsSpanned } : {}),
    ...(Object.keys(ossiaSpanned).length > 0 ? { ossiaSpans: ossiaSpanned } : {}),
    ...(draft.pedal.length > 0 ? { pedal: writePedalLine(draft.pedal) } : {}),
    ...(draft.flow ? { flow: draft.flow } : {}),
  }
}

function ossiaWritten(
  draft: Draft,
  placed: readonly PlacedBar[],
  ticks: readonly Tick[],
): Pick<PieceMusic, 'ossia'> {
  const written = Object.fromEntries(
    HAND_IDS.flatMap((hand) => {
      const notes = draft.ossia?.[hand] ?? []
      return notes.length > 0 ? [[hand, writeOssia(handBars(notes, placed), ticks)]] : []
    }),
  )
  return Object.keys(written).length > 0 ? { ossia: written } : {}
}

export function musicToSave(draft: Draft): PieceMusic | null {
  try {
    const music = writeDraft(draft)
    readMusic(music)
    return music
  } catch {
    return null
  }
}

export const everyNote = (draft: Draft): readonly DraftNote[] => [
  ...draft.hands.rh,
  ...draft.hands.lh,
  ...draft.staves.flatMap((staff) => staff.notes),
  ...HAND_IDS.flatMap((hand) => draft.ossia?.[hand] ?? []),
]

type StaffChange = (notes: readonly DraftNote[], layer: NoteLayer, ossia: boolean) => DraftNote[]

function ossiaChanged(draft: Draft, change: StaffChange): Pick<Draft, 'ossia'> {
  const ossia = Object.fromEntries(
    HAND_IDS.flatMap((hand) => {
      const notes = draft.ossia?.[hand]
      const changed = notes ? change(notes, hand, true) : []
      return changed.length > 0 ? [[hand, changed]] : []
    }),
  )
  return Object.keys(ossia).length > 0 ? { ossia } : {}
}

export function withEveryStaff(draft: Draft, change: StaffChange): Draft {
  const { ossia: _was, ...rest } = draft
  return {
    ...rest,
    staves: draft.staves.map((staff, place) => ({
      ...staff,
      notes: change(staff.notes, singleStaff(place), false),
    })),
    hands: { rh: change(draft.hands.rh, 'rh', false), lh: change(draft.hands.lh, 'lh', false) },
    ...ossiaChanged(draft, change),
  }
}

export const singleStaffOf = (
  draft: Pick<Draft, 'staves'>,
  layer: Layer,
): DraftStaff | undefined =>
  layer === 'chords' || isHandLayer(layer) ? undefined : draft.staves[staffPlace(layer)]
