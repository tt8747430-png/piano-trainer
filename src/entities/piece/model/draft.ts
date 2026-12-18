import { catalogPatterns, type PatternId } from '@/entities/pattern/@x/piece'
import { isOneOf } from '@/shared/lib'
import type { HandNote, Performance } from '@/shared/lib/arrangement'
import {
  OTHER_VOICES,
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
  type OtherVoice,
} from '@/shared/lib/music'
import {
  isSingleStaff,
  singleStaff,
  staffPlace,
  type SingleStaff,
  type StaffId,
} from '@/shared/lib/notation'
import {
  defaultLyricsStaff,
  lyricsStaff,
  type ChartPiece,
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
import { readMusic, type PieceMusic } from './music'
import { keyText } from './key-text'
import { markedSections, sectionToken, type SectionMark } from './section-mark'
import { writeBar } from './write-chart'
import { writeHand, writeOssia } from './write-hands'
import { writePedalLine } from './pedal-line'
import { layoutsKept } from './song-layouts'
import { writeStaff } from './write-staff'
import type { NotationRules } from './piece-layout'
import { type ScoreHeader } from './score-header'
import { arrangePiece, ownChoice } from './arrange-piece'
import { clefFor } from './clef-for'
import { barsOf, chordsAt, forcesOf, startsIn, type PlacedBar } from './timeline'

export type Layer = 'chords' | SingleStaff | HandId
export type NoteLayer = Exclude<Layer, 'chords'>
export const isHandLayer = isOneOf<HandId>(HAND_IDS)

export interface DraftNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly finger?: Finger
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
  readonly voice?: OtherVoice
  readonly cross?: true
  readonly courtesy?: true
}

export interface DraftChord {
  readonly at: Tick
  readonly chord: Chord
  readonly method?: string
  readonly look?: ChordLook
}

export interface DraftBar extends BarMarks {
  readonly ticks: Tick
  readonly chords: readonly DraftChord[]
  readonly clefs?: BarClefs
}

export interface DraftSection {
  readonly mark: SectionMark
  readonly lines: readonly (readonly DraftBar[])[]
}

export interface DraftStaff {
  readonly name?: StaffName
  readonly clef: Clef
  readonly transposition?: number
  readonly notes: readonly DraftNote[]
  readonly rides?: true
}

export interface Draft {
  readonly title?: string
  readonly header?: ScoreHeader
  readonly notation: NotationRules
  readonly players?: readonly Player[]
  readonly groups?: readonly PlayerGroup[]
  readonly layouts: SongLayouts
  readonly key: Key
  readonly meter: Meter
  readonly timeSymbol?: true
  readonly grouping?: readonly number[]
  readonly tempoUnit?: TempoUnit
  readonly tempoText?: string
  readonly tempo: number
  readonly tempoTo?: number
  readonly pattern: PatternId
  readonly sections: readonly DraftSection[]
  readonly staves: readonly DraftStaff[]
  readonly leadSheet: boolean
  readonly lyricsOn: LyricsStaff
  readonly hands: Readonly<Record<HandId, readonly DraftNote[]>>
  readonly ossia?: Readonly<Partial<Record<HandId, readonly DraftNote[]>>>
  readonly pedal: readonly PedalEvent[]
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
      lines: (chart.sections[s]?.lines ?? []).map((line) =>
        line.map((bar): DraftBar => {
          const start = tick
          const ticks = beatsToTicks(bar.beats)
          tick += ticks
          let at = 0
          const chords = bar.chords.map(({ beats, method, look, words: _words, ...chord }) => {
            const placed = { at, chord, ...(method ? { method } : {}), ...(look ? { look } : {}) }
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
  const firstLine = sections[0]?.lines[0]
  const first = firstLine?.[0]
  if (firstLine && first) {
    const clefs = { ...first.clefs }
    for (const hand of HAND_IDS) {
      const whole = !sections.some((section) =>
        section.lines.some((line) => line.some((bar) => bar.clefs?.[hand] !== undefined)),
      )
      const played = left.filter((each) => each.hand === hand).length === barCount(sections)
      if (!whole || !played) continue
      const clef = clefFor(hands[hand], hand === 'rh' ? 'upper' : 'lower')
      if (clef !== HOME_CLEF[hand]) clefs[hand] = clef
    }
    if (Object.keys(clefs).length > 0) firstLine[0] = { ...first, clefs }
  }
  return {
    ...(music.title === undefined ? {} : { title: music.title }),
    ...(music.header ? { header: music.header } : {}),
    notation: music.notation ?? {},
    ...(music.players ? { players: music.players } : {}),
    ...(music.groups ? { groups: music.groups } : {}),
    layouts: music.layouts ?? {},
    key,
    meter: music.meter,
    ...(music.timeSymbol ? { timeSymbol: true } : {}),
    ...(music.grouping ? { grouping: music.grouping } : {}),
    ...(music.tempoUnit ? { tempoUnit: music.tempoUnit } : {}),
    ...(music.tempoText ? { tempoText: music.tempoText } : {}),
    tempo: music.tempo,
    ...(music.tempoTo ? { tempoTo: music.tempoTo } : {}),
    pattern: music.pattern,
    sections,
    staves: (music.staves ?? []).map(({ name, transposition }, place) => ({
      ...(name === undefined ? {} : { name }),
      ...(transposition ? { transposition } : {}),
      clef: staves[place]?.clef ?? 'treble',
      notes: [...(staves[place]?.notes ?? [])],
    })),
    leadSheet: music.leadSheet === true && (music.staves?.length ?? 0) > 0,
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
    pedal: [...(chart.pedal ?? [])],
  }
}

const barCount = (sections: readonly { readonly lines: readonly (readonly DraftBar[])[] }[]) =>
  sections.reduce((sum, section) => sum + section.lines.reduce((n, line) => n + line.length, 0), 0)

function chartBar(bar: DraftBar) {
  return {
    chords: chordsAt(bar).map(({ chord, ticks, method, look }) => ({
      ...chord,
      beats: ticks / TICKS_PER_BEAT,
      ...(method ? { method } : {}),
      ...(look ? { look } : {}),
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
  const staves = draft.staves.map(({ name, clef, transposition, notes }, place) => {
    return {
      ...(name === undefined ? {} : { name }),
      ...(transposition ? { transposition } : {}),
      ...(clef === 'treble' ? {} : { clef }),
      notes: writeStaff(
        notes,
        timeline,
        placed.map(({ bar }) => bar.clefs?.[place]),
      ),
    }
  })
  return {
    ...(draft.title === undefined ? {} : { title: draft.title }),
    ...(draft.header && Object.keys(draft.header).length > 0 ? { header: draft.header } : {}),
    ...(Object.keys(draft.notation).length > 0 ? { notation: draft.notation } : {}),
    ...(draft.players ? { players: draft.players } : {}),
    ...(draft.groups ? { groups: draft.groups } : {}),
    ...optionalLayouts(layoutsKept(draft.layouts)),
    key: keyText(draft.key),
    meter: draft.meter,
    ...(draft.timeSymbol ? { timeSymbol: true } : {}),
    ...(draft.grouping ? { grouping: draft.grouping } : {}),
    ...(draft.tempoUnit ? { tempoUnit: draft.tempoUnit } : {}),
    ...(draft.tempoText ? { tempoText: draft.tempoText } : {}),
    tempo: draft.tempo,
    ...(draft.tempoTo ? { tempoTo: draft.tempoTo } : {}),
    pattern: draft.pattern,
    lines: draft.sections.flatMap((section) =>
      section.lines.map((line, l) => {
        const bars = line
          .map((bar) => writeBar(chartBar(bar), forces[written++]?.meter ?? draft.meter))
          .join(' ')
        return l === 0 ? `${sectionToken(section.mark)} ${bars}` : bars
      }),
    ),
    ...(staves.length > 0 ? { staves } : {}),
    ...(draft.leadSheet && staves.length > 0 ? { leadSheet: true } : {}),
    ...(lyrics.length > 0 ? { lyrics } : {}),
    ...(lyrics.length > 0 && draft.lyricsOn !== defaultLyricsStaff({ staves })
      ? { lyricsOn: draft.lyricsOn }
      : {}),
    ...(words.length > 0 ? { words } : {}),
    hands: {
      rh: writeHand(handBars(draft.hands.rh, placed), ticks, clefs('rh')),
      lh: writeHand(handBars(draft.hands.lh, placed), ticks, clefs('lh')),
    },
    ...ossiaWritten(draft, placed, ticks),
    ...(draft.pedal.length > 0 ? { pedal: writePedalLine(draft.pedal) } : {}),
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

export const layerStaff = (layer: NoteLayer): StaffId =>
  isHandLayer(layer) ? (layer === 'lh' ? 'bass' : 'treble') : layer

export const staffLayer = (staff: StaffId): NoteLayer =>
  isSingleStaff(staff) ? staff : staff === 'bass' ? 'lh' : 'rh'
