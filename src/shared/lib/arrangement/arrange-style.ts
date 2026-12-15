import {
  barTicks,
  beatsToTicks,
  isCompound,
  meterParts,
  midi,
  pitchClass,
  pitchClassOf,
  spellChord,
  TICKS_PER_BEAT,
  type Chord,
  type Meter,
  type Midi,
  type Tick,
} from '@/shared/lib/music'
import { arrange } from './arrange'
import { sheetToChart, type ChordSheet, type PlayedBar } from './chord-sheet'
import type { Pattern, Performance, PerformanceNote } from './types'

export const DRUM_VOICES = [
  'kick',
  'snare',
  'rim',
  'hatClosed',
  'hatOpen',
  'hatPedal',
  'ride',
  'rideBell',
  'crash',
  'tomHigh',
  'tomMid',
  'tomFloor',
] as const
export type DrumVoice = (typeof DRUM_VOICES)[number]

export type StepVelocities = readonly number[]
export type DrumGrid = Partial<Readonly<Record<DrumVoice, StepVelocities>>>

type BassDegree = 'root' | 'fifth' | 'octave' | 'third' | 'approach'
export interface BassStep {
  readonly step: number
  readonly degree: BassDegree
  readonly velocity: number
  readonly length: number
}
export interface BassLine {
  readonly steps: number
  readonly notes: readonly BassStep[]
}

export interface StyleParts {
  readonly piano: Pattern | null
  readonly bass: BassLine | null
  readonly drums: DrumGrid | null
  readonly fill?: { readonly bass?: BassLine; readonly drums?: DrumGrid }
  readonly crash?: boolean
}

export interface BassNote {
  readonly midi: Midi
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly velocity: number
}
export interface DrumHit {
  readonly voice: DrumVoice
  readonly tick: Tick
  readonly velocity: number
}
export interface Band {
  readonly bars: readonly PlayedBar[]
  readonly totalTicks: Tick
  readonly piano: Performance | null
  readonly bass: readonly BassNote[]
  readonly drums: readonly DrumHit[]
}

const DEGREES: Readonly<Record<string, BassDegree>> = {
  r: 'root',
  '5': 'fifth',
  '8': 'octave',
  '3': 'third',
  a: 'approach',
}

const STROKES: Readonly<Record<string, number>> = { X: 1, x: 0.75, o: 0.45, '.': 0 }

export const drumSteps = (written: string): StepVelocities =>
  [...written].map((char) => STROKES[char] ?? 0)

export function bassLine(written: string): BassLine {
  const chars = [...written]
  const notes: BassStep[] = []
  chars.forEach((char, step) => {
    const degree = DEGREES[char.toLowerCase()]
    if (!degree) return
    let length = 1
    while (step + length < chars.length && chars[step + length] === '.') length++
    const accented = char === 'R' || char === 'A' || step === 0
    notes.push({ step, degree, velocity: accented ? 1 : step % 4 === 0 ? 0.85 : 0.7, length })
  })
  return { steps: chars.length, notes }
}

export function barSteps(meter: Meter): number {
  const { count, unit } = meterParts(meter)
  return unit === 2 ? count * 8 : unit === 4 ? count * 4 : count * 2
}

function stepTick(meter: Meter, k: number, swing: boolean): Tick | null {
  const step = barTicks(meter) / barSteps(meter)
  if (!swing || isCompound(meter)) return Math.round(k * step)
  const into = k % 4
  if (into === 3) return null
  return Math.floor(k / 4) * TICKS_PER_BEAT + Math.round((into * TICKS_PER_BEAT) / 3)
}

const gridAt = <T>(grid: readonly T[], k: number): T | undefined =>
  grid.length === 0 ? undefined : grid[k % grid.length]

const LOWEST_ROOT = 28
const rootMidi = (chord: Chord): number =>
  LOWEST_ROOT + pitchClass(pitchClassOf(chord.bass ?? chord.root) - LOWEST_ROOT)

function degreeMidi(degree: BassDegree, chord: Chord, next: Chord | undefined): number {
  const root = rootMidi(chord)
  const own = pitchClassOf(chord.root)
  const above = (role: string, otherwise: number) => {
    const tone = spellChord(chord.root, chord.quality).find((each) => each.role === role)
    return root + (tone ? pitchClass(tone.pitchClass - own) : otherwise)
  }
  switch (degree) {
    case 'root':
      return root
    case 'fifth':
      return above('5th', 7)
    case 'octave':
      return root + 12
    case 'third':
      return above('3rd', 4)
    case 'approach': {
      if (!next || pitchClassOf(next.root) === own) return above('5th', 7)
      const target = rootMidi(next)
      return target + (target > root ? -1 : 1)
    }
  }
}

const BASS_LEVEL = 0.22

interface Sounding {
  readonly chord: Chord
  readonly from: Tick
  readonly to: Tick
  readonly struck: boolean
}

function chordsOf(bar: PlayedBar): Sounding[] {
  return bar.chords.map((each) => ({
    chord: each.chord,
    from: beatsToTicks(each.from),
    to: beatsToTicks(each.from + each.beats),
    struck: true,
  }))
}

function bassOf(
  bar: PlayedBar,
  line: BassLine,
  meter: Meter,
  swing: boolean,
  after: Chord | undefined,
): BassNote[] {
  const steps = barSteps(meter)
  const end = barTicks(meter)
  const chords = chordsOf(bar)
  const at = (tick: Tick) => chords.findLast((each) => each.from <= tick)
  const written = Array.from({ length: Math.ceil(steps / line.steps) }, (_, round) =>
    line.notes.map((note) => ({ ...note, step: note.step + round * line.steps })),
  )
    .flat()
    .filter((note) => note.step < steps)
  const placed = written.flatMap((note) => {
    const tick = stepTick(meter, note.step, swing)
    const until = stepTick(meter, Math.min(steps, note.step + note.length), false) ?? end
    return tick === null ? [] : [{ ...note, tick, until: Math.max(until, tick + 1) }]
  })
  const changes = chords
    .filter((each) => each.struck && !placed.some((note) => note.tick === each.from))
    .map((each) => ({
      step: -1,
      degree: 'root' as const,
      velocity: 0.85,
      length: 0,
      tick: each.from,
      until: end,
    }))
  if (line.notes.length === 0) return []
  const notes = [...placed, ...changes].sort((a, b) => a.tick - b.tick)
  return notes.map((note, i) => {
    const sounding = at(note.tick) ?? chords[0]
    const chordIndex = sounding ? chords.indexOf(sounding) : -1
    const next = chords[chordIndex + 1]?.chord ?? after
    const stop = Math.min(note.until, notes[i + 1]?.tick ?? end, sounding?.to ?? end)
    const chord = sounding?.chord ?? bar.chords[0]?.chord
    return {
      midi: midi(chord ? degreeMidi(note.degree, chord, next) : LOWEST_ROOT),
      startTick: bar.startTick + note.tick,
      durationTicks: Math.max(1, stop - note.tick),
      velocity: note.velocity * BASS_LEVEL,
    }
  })
}

function drumsOf(
  bar: PlayedBar,
  grid: DrumGrid,
  meter: Meter,
  swing: boolean,
  crash: boolean,
): DrumHit[] {
  const steps = barSteps(meter)
  const hits: DrumHit[] = []
  if (crash) hits.push({ voice: 'crash', tick: bar.startTick, velocity: 0.9 })
  for (const key of Object.keys(grid)) {
    const voice = DRUM_VOICES.find((each) => each === key)
    if (!voice) continue
    const velocities = grid[voice] ?? []
    for (let k = 0; k < steps; k++) {
      const velocity = gridAt(velocities, k) ?? 0
      if (velocity <= 0) continue
      if (crash && k === 0 && (voice === 'hatClosed' || voice === 'ride' || voice === 'crash'))
        continue
      const tick = stepTick(meter, k, swing)
      if (tick !== null) hits.push({ voice, tick: bar.startTick + tick, velocity })
    }
  }
  return hits.sort((a, b) => a.tick - b.tick)
}

export interface BandBar {
  readonly parts: StyleParts
  readonly fill: boolean
  readonly break: boolean
  readonly ending: boolean
}

const stroke = (bar: PlayedBar): DrumHit[] => [
  { voice: 'crash', tick: bar.startTick, velocity: 0.9 },
  { voice: 'kick', tick: bar.startTick, velocity: 1 },
]

export function arrangeStyle(
  sheet: ChordSheet,
  bars: readonly PlayedBar[],
  plays: readonly BandBar[],
  options: { readonly swing?: boolean; readonly block?: boolean },
): Band {
  const swing = options.swing === true
  const totalTicks = bars.reduce((sum, bar) => sum + beatsToTicks(bar.beats), 0)
  if (bars.length === 0) return { bars, totalTicks, piano: null, bass: [], drums: [] }
  const chart = sheetToChart(sheet, bars)
  const patterns = [
    ...new Set(plays.flatMap((play) => (play.parts.piano ? [play.parts.piano] : []))),
  ]
  const performances = new Map(
    patterns.map((pattern) => [
      pattern,
      arrange(chart, {
        tonic: sheet.key.tonic,
        pattern,
        ...(options.block ? { inversion: 0, nearest: false } : {}),
      }),
    ]),
  )
  const bass: BassNote[] = []
  const drums: DrumHit[] = []
  const notes: PerformanceNote[] = []
  bars.forEach((bar, i) => {
    const play = plays[i]
    if (!play) return
    const own = play.parts
    const start = bar.startTick
    const end = start + beatsToTicks(bar.beats)
    const struck = play.break || play.ending
    const held = <T extends { readonly durationTicks: Tick }>(note: T): T => ({
      ...note,
      durationTicks: play.ending ? end - start : Math.min(note.durationTicks, TICKS_PER_BEAT),
    })
    const performance = own.piano ? performances.get(own.piano) : undefined
    const piano = (performance?.notes ?? []).filter(
      (note) => note.startTick >= start && note.startTick < (struck ? start + 1 : end),
    )
    notes.push(...(struck ? piano.map(held) : piano))
    const after = bars[i + 1]?.chords[0]?.chord
    const line = (play.fill ? own.fill?.bass : undefined) ?? own.bass
    if (line) {
      const played = bassOf(bar, line, sheet.meter, swing, after)
      bass.push(...(struck ? played.filter((note) => note.startTick === start).map(held) : played))
    }
    const grid = (play.fill ? own.fill?.drums : undefined) ?? own.drums
    if (grid && struck) drums.push(...stroke(bar))
    else if (grid)
      drums.push(...drumsOf(bar, grid, sheet.meter, swing, own.crash === true && bar.sectionStart))
  })
  const [first] = performances.values()
  return { bars, totalTicks, piano: first ? { ...first, notes } : null, bass, drums }
}
