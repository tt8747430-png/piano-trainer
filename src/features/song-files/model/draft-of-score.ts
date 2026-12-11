import type { PatternId } from '@/entities/pattern'
import { keyText, PIECE_TEMPO, tempoUpTo, type HandId, type LyricsStaff } from '@/entities/piece'
import type {
  Draft,
  DraftBar,
  DraftHeading,
  DraftNote,
  DraftSection,
  DraftStaff,
} from '@/features/score-editor'
import { LEFT_OUT, type ReadBar, type ReadNote, type ReadScore } from '@/shared/lib/musicxml'
import {
  barMarksOf,
  keySignature,
  NOTE_VOICES,
  TICKS_PER_BEAT,
  voiceField,
  type Chord,
  type ChordLook,
  type Clef,
  type Key,
  type Meter,
  type Tick,
} from '@/shared/lib/music'
import { readSongFileData } from './app-data'

export const LEFT_KINDS = [...LEFT_OUT, 'voices', 'clefs', 'lyrics', 'staves', 'tempo'] as const
export type LeftKind = (typeof LEFT_KINDS)[number]
export type LeftCounts = Readonly<Partial<Record<LeftKind, number>>>

const NEW_SONG_PATTERN: PatternId = 'r1'
const NEW_SONG_TEMPO = 90
const BARS_PER_LINE = 4

const HEADING_WORDS: readonly [RegExp, DraftHeading['kind']][] = [
  [/^(intro|introduction|вступление)\b/i, 'intro'],
  [/^(verse|куплет)\b/i, 'verse'],
  [/^(chorus|refrain|припев)\b/i, 'chorus'],
  [/^(bridge|бридж)\b/i, 'bridge'],
  [/^(interlude|instrumental|проигрыш)\b/i, 'interlude'],
  [/^(ending|outro|coda|окончание|кода)\b/i, 'ending'],
]
const LABEL_MAX = 12

const sameKey = (a: Key, b: Key) => keySignature(a) === keySignature(b) && a.minor === b.minor

interface Form {
  readonly sections: readonly { readonly start: number; readonly lines: readonly number[] }[]
  readonly headings: readonly DraftHeading[]
}

function formOf(score: ReadScore): {
  form: Form
  pattern: PatternId
  methods: Map<string, string>
  own: boolean
  voiced?: Readonly<Record<HandId, ReadonlySet<number>>>
} {
  const data = readSongFileData(score.appData)
  const total = data?.sections.reduce((sum, s) => sum + s.lines.reduce((a, b) => a + b, 0), 0)
  if (data && total === score.bars.length) {
    let start = 0
    const sections = data.sections.map((section) => {
      const at = start
      start += section.lines.reduce((a, b) => a + b, 0)
      return { start: at, lines: section.lines }
    })
    return {
      form: { sections, headings: data.sections.map((section) => section.heading) },
      pattern: data.pattern,
      methods: new Map(data.methods.map(([bar, chord, method]) => [`${bar} ${chord}`, method])),
      own: true,
      ...(data.voiced
        ? { voiced: { rh: new Set(data.voiced.rh), lh: new Set(data.voiced.lh) } }
        : {}),
    }
  }
  return { form: foundForm(score), pattern: NEW_SONG_PATTERN, methods: new Map(), own: false }
}

function foundForm(score: ReadScore): Form {
  const starts: { start: number; rehearsal?: string }[] = [{ start: 0 }]
  let key = score.key
  let meter = score.meter
  const bars = score.bars
  bars.forEach((bar, index) => {
    if (index === 0) {
      if (bar.rehearsal) starts[0] = { start: 0, rehearsal: bar.rehearsal }
      return
    }
    const keyChange = bar.key !== undefined && !sameKey(bar.key, key)
    if (bar.key) key = bar.key
    const next = bars[index + 1]
    const lasting =
      bar.meter !== undefined &&
      bar.meter !== meter &&
      (next === undefined || next.meter === undefined)
    if (bar.meter && (next === undefined || next.meter === undefined)) meter = bar.meter
    if (keyChange || lasting || bar.rehearsal)
      starts.push({ start: index, ...(bar.rehearsal ? { rehearsal: bar.rehearsal } : {}) })
  })
  const systems = bars.some((bar) => bar.lineStart)
  const sections = starts.map(({ start }, s) => {
    const end = starts[s + 1]?.start ?? bars.length
    const lines: number[] = []
    let line = 0
    for (let index = start; index < end; index += 1) {
      const breaks = systems ? bars[index]?.lineStart === true : line === BARS_PER_LINE
      if (line > 0 && breaks) {
        lines.push(line)
        line = 0
      }
      line += 1
    }
    lines.push(line)
    return { start, lines }
  })
  let letter = 0
  const headings = starts.map(({ rehearsal }): DraftHeading => {
    const words = rehearsal?.trim() ?? ''
    const kind = HEADING_WORDS.find(([pattern]) => pattern.test(words))?.[1]
    if (kind) return { kind }
    if (starts.length === 1) return { kind: 'verse' }
    const label =
      words !== '' && words.length <= LABEL_MAX ? words : String.fromCharCode(65 + letter)
    letter += 1
    return { kind: 'part', label }
  })
  return { sections, headings }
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
  if (inBar.some(({ chord }) => chord === null)) sounding.chord = undefined
  const placed: { at: Tick; chord: Chord; look?: ChordLook }[] = inBar.flatMap(
    ({ startTick, chord, look }) =>
      chord ? [{ at: startTick - bar.startTick, chord, ...(look ? { look } : {}) }] : [],
  )
  const [first] = placed
  if (first && first.at > 0) {
    if (sounding.chord) placed.unshift({ at: 0, chord: sounding.chord })
    else placed[0] = { ...first, at: 0 }
  }
  if (!first && sounding.chord) placed.push({ at: 0, chord: sounding.chord })
  sounding.chord = placed.at(-1)?.chord ?? sounding.chord
  return placed.map(({ at, chord, look }, place) => {
    const method = methods.get(`${index} ${place}`)
    return { at, chord, ...(method ? { method } : {}), ...(look ? { look } : {}) }
  })
}

const draftNote = (n: ReadNote, end: Tick, lyrics: boolean): DraftNote => ({
  midi: n.midi,
  spelled: n.spelled,
  startTick: n.startTick,
  durationTicks: Math.min(n.durationTicks, end - n.startTick),
  ...(n.finger === undefined ? {} : { finger: n.finger }),
  ...(n.courtesy ? { courtesy: n.courtesy } : {}),
  ...(n.marks ? { marks: n.marks } : {}),
  ...(lyrics && n.lyrics ? { lyrics: n.lyrics } : {}),
})

const voiceNumber = (n: ReadNote) => Number(n.voice.split(':').at(-1)) || 0

function inVoices(
  notes: readonly DraftNote[],
  read: readonly ReadNote[],
  voicedIn: ((tick: Tick) => boolean) | null,
): DraftNote[] {
  return notes.map((n, i): DraftNote => {
    const at = read[i]
    const number = at ? voiceNumber(at) : 0
    if (number < 1 || (voicedIn && !voicedIn(n.startTick))) return n
    const voice = NOTE_VOICES[(number - 1) % NOTE_VOICES.length]
    return voice === undefined ? n : { ...n, ...voiceField(voice) }
  })
}

function oneLine(notes: readonly ReadNote[]): { line: ReadNote[]; left: number } {
  const voice = notes.toSorted((a, b) => voiceNumber(a) - voiceNumber(b))[0]?.voice
  const top = new Map<Tick, ReadNote>()
  for (const n of notes) {
    if (n.voice !== voice) continue
    const held = top.get(n.startTick)
    if (!held || n.midi > held.midi) top.set(n.startTick, n)
  }
  const line = [...top.values()].sort((a, b) => a.startTick - b.startTick)
  return {
    line: line.map((n, i) => {
      const next = line[i + 1]?.startTick ?? Infinity
      return n.startTick + n.durationTicks > next ? { ...n, durationTicks: next - n.startTick } : n
    }),
    left: notes.length - line.length,
  }
}

export function draftOfScore(score: ReadScore): { draft: Draft; leftOut: LeftCounts } {
  const leftOut: Partial<Record<LeftKind, number>> = { ...score.leftOut }
  const leave = (kind: LeftKind, count = 1) => {
    if (count > 0) leftOut[kind] = (leftOut[kind] ?? 0) + count
  }
  const { form, pattern, methods, own, voiced } = formOf(score)
  const barAt = (tick: Tick) =>
    score.bars.findIndex((bar) => tick >= bar.startTick && tick < bar.startTick + bar.ticks)
  const voicedIn = (hand: HandId) => {
    const bars = voiced?.[hand]
    return bars ? (tick: Tick) => bars.has(barAt(tick)) : null
  }
  const pianoPart = score.parts.findLast((part) => part.staves.length >= 2)
  const [rhStaff, lhStaff, ...more] = pianoPart?.staves ?? []
  for (const extra of more)
    leave('staves', score.notes.filter((n) => n.staff === extra).length || 1)
  const single = score.parts.filter((part) => part !== pianoPart).flatMap((part) => part.staves)
  const end = score.bars.reduce((sum, bar) => sum + bar.ticks, 0)

  const sung = new Map<number, number>()
  for (const n of score.notes)
    if (n.lyrics && n.lyrics.some(Boolean)) sung.set(n.staff, (sung.get(n.staff) ?? 0) + 1)
  const singer = [...sung].sort(([, a], [, b]) => b - a)[0]?.[0]
  const lyricsOn: LyricsStaff =
    singer !== undefined && single.includes(singer) ? single.indexOf(singer) : 'rh'
  const keeps = (staff: number) => staff === singer && (single.includes(staff) || staff === rhStaff)
  for (const [staff, count] of sung) if (!keeps(staff)) leave('lyrics', count)

  const notesOn = (staff: number | undefined) =>
    staff === undefined ? [] : score.notes.filter((n) => n.staff === staff && n.startTick < end)
  const staves: DraftStaff[] = single.map((staff) => {
    const { line, left } = oneLine(notesOn(staff))
    leave('voices', left)
    const read = score.staves[staff]
    const name =
      score.parts[read?.part ?? -1]?.staves.length === 1
        ? score.parts[read?.part ?? -1]?.name
        : undefined
    if (score.bars.some((bar) => bar.clefs?.[staff] !== undefined)) leave('clefs')
    return {
      ...(name ? { name } : {}),
      clef: read?.clef ?? 'treble',
      ...(read?.transposition ? { transposition: read.transposition } : {}),
      notes: line.map((n) => draftNote(n, end, keeps(staff))),
    }
  })

  const handClef = (staff: number | undefined, bar: ReadBar, index: number): Clef | undefined =>
    staff === undefined
      ? undefined
      : (bar.clefs?.[staff] ?? (index === 0 ? score.staves[staff]?.clef : undefined))
  let key = score.key
  let meter: Meter = score.meter
  const sounding: { chord?: Chord } = {}
  const sections: DraftSection[] = form.sections.map((section, s) => {
    const heading = form.headings[s] ?? { kind: 'verse' }
    const firstBar = score.bars[section.start]
    if (firstBar?.key) key = firstBar.key
    if (firstBar?.meter) meter = firstBar.meter
    const ownKey = !sameKey(key, score.key) ? { key: keyText(key) } : {}
    const ownMeter = meter !== score.meter ? { meter } : {}
    const { key: _key, meter: _meter, ...named } = heading
    let index = section.start
    const lines = section.lines.map((count) =>
      Array.from({ length: count }, (): DraftBar => {
        const bar = score.bars[index]
        const at = index
        index += 1
        if (!bar) return { ticks: 0, chords: [] }
        const rh = handClef(rhStaff, bar, at)
        const lh = handClef(lhStaff, bar, at)
        const clefs = {
          ...(rh && (at > 0 || rh !== 'treble') ? { rh } : {}),
          ...(lh && (at > 0 || lh !== 'bass') ? { lh } : {}),
        }
        return {
          ticks: bar.ticks,
          chords: barChords(score, bar, at, methods, sounding),
          ...barMarksOf(bar),
          ...(Object.keys(clefs).length > 0 ? { clefs } : {}),
        }
      }),
    )
    return { heading: own ? heading : { ...named, ...ownKey, ...ownMeter }, lines }
  })

  const tempo = score.tempo ?? NEW_SONG_TEMPO
  const kept = Math.min(PIECE_TEMPO.max, Math.max(PIECE_TEMPO.min, tempo))
  if (kept !== tempo) leave('tempo')
  const opening = Math.round(kept * TICKS_PER_BEAT) / TICKS_PER_BEAT
  const tempoTo = tempoUpTo(opening, score.tempoTo)
  const draft: Draft = {
    key: score.key,
    meter: score.meter,
    ...(score.timeSymbol ? { timeSymbol: true } : {}),
    ...(score.tempoUnit ? { tempoUnit: score.tempoUnit } : {}),
    tempo: opening,
    ...(tempoTo === undefined ? {} : { tempoTo }),
    ...(score.tempoText ? { tempoText: score.tempoText } : {}),
    pattern,
    sections,
    staves,
    leadSheet:
      staves.length > 0 &&
      (!pianoPart || pianoPart.staves.every((staff) => score.staves[staff]?.hidden)),
    lyricsOn,
    hands: {
      rh: inVoices(
        notesOn(rhStaff).map((n) => draftNote(n, end, keeps(rhStaff ?? -1))),
        notesOn(rhStaff),
        voicedIn('rh'),
      ),
      lh: inVoices(
        notesOn(lhStaff).map((n) => draftNote(n, end, false)),
        notesOn(lhStaff),
        voicedIn('lh'),
      ),
    },
    pedal: score.pedal.filter(({ tick }) => tick <= end),
  }
  return { draft, leftOut }
}
