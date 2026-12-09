import { PIECE_TEMPO, readSharedSong, type SharedSong } from '@/entities/piece'
import { quantise, takeGrids, type QuantisedNote, type Take } from '@/entities/take'
import { writeDraft, type Draft, type DraftNote } from '@/features/score-editor'
import { readMidiFile, type MidiPart } from '@/shared/lib/read-midi-file'
import {
  barTicks,
  isCompound,
  keyOfNotes,
  meterOf,
  midi,
  pitchClass,
  pedalLine,
  signatureKey,
  spellInKey,
  TICKS_PER_BEAT,
  type Meter,
  type Midi,
  type PedalEvent,
  type Tick,
} from '@/shared/lib/music'
import { ticksOf, type Duration } from '@/shared/lib/notation'
import type { LeftKind } from './draft-of-score'
import { MOST_NOTES, SongFileError, titleOf, type ReadSong } from './song-of-music-xml'

const PIANO_NAME = /piano|pno|klav|keyboard|right hand|left hand|фортеп|рояль|пианино|правая|левая/i
export const MIDI_QUANTIZE = ['auto', '8', '16', '8t'] as const
export type MidiQuantize = (typeof MIDI_QUANTIZE)[number]

export interface MidiImportChoice {
  readonly split: Midi
  readonly quantize: MidiQuantize
}

export const MIDI_IMPORT: MidiImportChoice = { split: midi(60), quantize: 'auto' }
const BASS_BELOW: Midi = midi(60)
const LOWEST = 21
const HIGHEST = 108
const MIDI_TEMPO = 120
const BARS_PER_LINE = 4

function takeOf(parts: readonly MidiPart[], msPerTick: number, tempo: number, meter: Meter): Take {
  const notes = parts
    .flatMap((part) => part.notes)
    .map((n) => ({
      midi: midi(n.key),
      at: n.on * msPerTick,
      held: (n.off - n.on) * msPerTick,
      velocity: n.velocity,
    }))
    .sort((a, b) => a.at - b.at)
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

function snapped(take: Take, quantize: MidiQuantize): QuantisedNote[] {
  const grids = takeGrids(take.meter)
  const chosen = quantize === 'auto' ? undefined : grids.find(ofKey(quantize))
  if (chosen) return quantise(take, chosen, { fillGaps: false, graces: false })
  const sixteenth = grids.find((grid) => grid.value === 16 && !grid.tuplet)
  const triplet = grids.find((grid) => grid.tuplet)
  if (!sixteenth) return []
  const plain = gridError(take, ticksOf(sixteenth, take.meter))
  const three = triplet ? gridError(take, ticksOf(triplet, take.meter)) : Infinity
  return quantise(take, three < plain / 2 ? (triplet ?? sixteenth) : sixteenth, {
    fillGaps: false,
    graces: false,
  })
}

function oneLine(notes: readonly QuantisedNote[]): QuantisedNote[] {
  const top = new Map<Tick, QuantisedNote>()
  for (const n of notes) {
    const held = top.get(n.startTick)
    if (!held || n.midi > held.midi) top.set(n.startTick, n)
  }
  const line = [...top.values()].sort((a, b) => a.startTick - b.startTick)
  return line.map((n, i) => {
    const next = line[i + 1]?.startTick ?? Infinity
    return n.startTick + n.durationTicks > next ? { ...n, durationTicks: next - n.startTick } : n
  })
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
  const piano = named.length > 0 ? named : parts.length <= 2 ? parts : []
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

export function songOfMidi(
  bytes: Uint8Array,
  fileName: string,
  { split: at, quantize }: MidiImportChoice = MIDI_IMPORT,
): ReadSong {
  const file = readMidiFile(bytes)
  const leftOut: Partial<Record<LeftKind, number>> = {}
  const leave = (kind: LeftKind, count = 1) => {
    if (count > 0) leftOut[kind] = (leftOut[kind] ?? 0) + count
  }
  leave('notes', file.drums)
  const played = file.parts
    .map((part) => {
      const notes = part.notes.filter((n) => n.key >= LOWEST && n.key <= HIGHEST)
      leave('notes', part.notes.length - notes.length)
      return { ...part, notes }
    })
    .filter((part) => part.notes.length > 0)
  if (played.length === 0) throw new SongFileError('not-a-score')
  if (played.reduce((sum, part) => sum + part.notes.length, 0) > MOST_NOTES)
    throw new SongFileError('too-large')

  const [time, ...times] = file.times
  const meter = (time && meterOf(time.count, time.unit)) ?? '4/4'
  if (time && !meterOf(time.count, time.unit)) leave('meters')
  const [first, ...tempos] = file.tempos
  const quarters = first?.quarters ?? MIDI_TEMPO
  const perBeat = isCompound(meter) ? 1.5 : 1
  const beats = quarters / perBeat
  const tickOf = (fileTick: number): Tick =>
    Math.round(((fileTick / file.division) * TICKS_PER_BEAT) / perBeat)
  const msPerTick = 60_000 / quarters / file.division
  const [signature] = file.keys
  const key =
    signature && Math.abs(signature.fifths) <= 7
      ? signatureKey(signature.fifths, signature.minor)
      : keyOfNotes(
          played.flatMap((part) => part.notes.map((n) => ({ key: n.key, length: n.off - n.on }))),
        )

  const { rh, lh, split, staves } = placeParts(played)
  const notesOf = (parts: readonly MidiPart[]) =>
    parts.length === 0 ? [] : snapped(takeOf(parts, msPerTick, beats, meter), quantize)
  const both = notesOf(split)
  const hands = {
    rh: [...notesOf(rh), ...both.filter((n) => n.midi >= at)],
    lh: [...notesOf(lh), ...both.filter((n) => n.midi < at)],
  }
  const single = staves.map((part) => {
    const all = notesOf([part])
    const line = oneLine(all)
    leave('voices', all.length - line.length)
    return { part, notes: line }
  })
  const spelled = (n: QuantisedNote): DraftNote => ({
    midi: n.midi,
    spelled: spellInKey(pitchClass(n.midi), key),
    startTick: n.startTick,
    durationTicks: n.durationTicks,
  })
  const handNotes = { rh: hands.rh.map(spelled), lh: hands.lh.map(spelled) }

  const end = [...hands.rh, ...hands.lh, ...single.flatMap((each) => each.notes)].reduce(
    (latest, n) => Math.max(latest, n.startTick + n.durationTicks),
    0,
  )
  const { sections, unread } = meterSections(times, tickOf, meter, end)
  leave('meters', unread)
  const count = sections.reduce((sum, section) => sum + section.bars, 0)
  const marked = new Map<DraftNote, number>()
  let heard = quarters
  for (const change of tempos) {
    if (Math.abs(change.quarters - heard) <= 0.5) continue
    heard = change.quarters
    const at = tickOf(change.tick)
    const mark = Math.round(change.quarters / perBeat)
    const reached = [handNotes.rh, handNotes.lh]
      .map(
        (notes) =>
          notes.filter((n) => n.startTick >= at).sort((a, b) => a.startTick - b.startTick)[0],
      )
      .find((n) => n !== undefined)
    if (reached && mark >= MARK_TEMPO.min && mark <= MARK_TEMPO.max) marked.set(reached, mark)
    else leave('tempos')
  }
  const withTempo = (n: DraftNote): DraftNote => {
    const mark = marked.get(n)
    return mark === undefined ? n : { ...n, marks: { ...n.marks, tempo: mark } }
  }
  const tempo = Math.min(PIECE_TEMPO.max, Math.max(PIECE_TEMPO.min, beats))
  if (tempo !== beats) leave('tempo')
  const draft: Draft = {
    key,
    meter,
    tempo: Math.round(tempo * TICKS_PER_BEAT) / TICKS_PER_BEAT,
    pattern: 'r1',
    sections: sections.map((section, i) => {
      const bars = Array.from({ length: section.bars }, () => ({
        ticks: barTicks(section.meter),
        chords: [],
      }))
      return {
        heading: {
          kind: 'verse',
          ...(section.meter !== (sections[i - 1]?.meter ?? meter) ? { meter: section.meter } : {}),
        },
        lines: Array.from({ length: Math.ceil(section.bars / BARS_PER_LINE) }, (_, i) =>
          bars.slice(i * BARS_PER_LINE, (i + 1) * BARS_PER_LINE),
        ),
      }
    }),
    staves: single.map(({ part, notes }) => ({
      ...(part.name ? { name: part.name.slice(0, 40) } : {}),
      clef:
        notes.length > 0 && notes.reduce((s, n) => s + n.midi, 0) / notes.length < BASS_BELOW
          ? 'bass'
          : 'treble',
      notes: notes.map(spelled),
    })),
    leadSheet: rh.length + lh.length + split.length === 0 && single.length > 0,
    lyricsOn: 'rh',
    hands: { rh: handNotes.rh.map(withTempo), lh: handNotes.lh.map(withTempo) },
    pedal: pedalOf([...rh, ...lh, ...split], msPerTick, beats, meter, count * barTicks(meter)),
  }
  let song: SharedSong | null
  try {
    song = readSharedSong({ ...writeDraft(draft), title: titleOf(file.title, fileName) })
  } catch {
    song = null
  }
  if (!song) throw new SongFileError('broken')
  return { song, leftOut }
}

const MARK_TEMPO = { min: 20, max: 400 } as const

function meterSections(
  times: readonly { readonly tick: number; readonly count: number; readonly unit: number }[],
  tickOf: (fileTick: number) => Tick,
  meter: Meter,
  end: Tick,
): { sections: { meter: Meter; bars: number }[]; unread: number } {
  const sections: { meter: Meter; bars: number }[] = []
  let unread = 0
  let current = meter
  let from: Tick = 0
  for (const time of times) {
    const next = meterOf(time.count, time.unit)
    if (next === current) continue
    const at = tickOf(time.tick)
    const bars = (at - from) / barTicks(current)
    if (!next || isCompound(next) !== isCompound(meter) || !Number.isInteger(bars) || bars < 1) {
      unread += 1
      continue
    }
    sections.push({ meter: current, bars })
    current = next
    from = at
  }
  sections.push({ meter: current, bars: Math.max(1, Math.ceil((end - from) / barTicks(current))) })
  return { sections, unread }
}

function pedalOf(
  parts: readonly MidiPart[],
  msPerTick: number,
  beats: number,
  meter: Meter,
  end: Tick,
): PedalEvent[] {
  const step = ticksOf({ value: 16, dots: 0 }, meter)
  const toTick = (fileTick: number) =>
    Math.min(
      end,
      Math.round((((fileTick * msPerTick) / 60_000) * beats * TICKS_PER_BEAT) / step) * step,
    )
  return pedalLine(
    parts
      .flatMap((part) => part.pedals)
      .flatMap((press): PedalEvent[] => [
        { tick: toTick(press.down), kind: 'down' },
        { tick: toTick(press.up), kind: 'up' },
      ]),
  )
}
