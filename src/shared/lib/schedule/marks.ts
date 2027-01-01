import { UNA_CORDA } from './pedal-marks'
import playback from './data/playback.json'
import { fullPlayback, type FullPlayback, type PerformanceNote } from '@piano/music/arrangement'
import {
  breathOf,
  caesuraOf,
  keyScale,
  isBlackKey,
  midi,
  pitchClass,
  pitchClassOf,
  spellScale,
  rollStrokes,
  type Dynamic,
  type Key,
  type Midi,
  type NoteMarks,
  type TremoloStrokes,
  LETTERS,
  letterIndex,
  note,
  type SpelledNote,
  type TrillAccidental,
  isPaired,
  pairedLevels,
  type HairpinSpan,
  type PlacedRest,
  type PlacedSpan,
  type Tick,
  isBaroque,
  baroqueOrnament,
} from '@piano/music'
import { partOf } from './legato'
import type { NoteSound } from './schedule'

type Level = keyof typeof playback.levels

const LEVEL: Readonly<Record<Level, number>> = playback.levels

const isLevel = (value: string): value is Level => Object.hasOwn(LEVEL, value)

function levelOf(force: string, name: string | undefined): number | undefined {
  if (name === undefined) return undefined
  if (!isLevel(name)) throw new Error(`Playback of "${force}": no level "${name}"`)
  return LEVEL[name]
}

interface DynamicPlay {
  readonly level?: number
  readonly stress?: number
  readonly strike?: number
}

const DYNAMIC_PLAY: ReadonlyMap<string, DynamicPlay> = new Map([
  ...Object.entries(LEVEL).map(([name, level]): [string, DynamicPlay] => [name, { level }]),
  ...Object.entries(playback.forces).map(([force, play]): [string, DynamicPlay] => {
    const level = levelOf(force, 'level' in play ? play.level : undefined)
    const strike = levelOf(force, 'strike' in play ? play.strike : undefined)
    return [
      force,
      {
        ...('stress' in play ? { stress: play.stress } : {}),
        ...(level === undefined ? {} : { level }),
        ...(strike === undefined ? {} : { strike }),
      },
    ]
  }),
])
const playOf = (dynamic: Dynamic) => {
  if (!isPaired(dynamic)) return DYNAMIC_PLAY.get(dynamic) ?? {}
  const parts = pairedLevels(dynamic)
  return parts ? { strike: LEVEL[parts[0]], level: LEVEL[parts[1]] } : {}
}
export const dynamicLevel = (dynamic: Dynamic): number => {
  const play = playOf(dynamic)
  return play.level ?? play.strike ?? 1
}

const {
  accent: ACCENT,
  marcato: MARCATO,
  stress: STRESS,
  unstress: UNSTRESS,
} = playback.articulations
const OPEN_HAIRPIN: Readonly<Record<'cresc' | 'dim', number>> = playback.hairpin
const hairpinSpread = (span: HairpinSpan): number => (span.poco ? 0.5 : span.molto ? 2 : 1)
const {
  glissStep: GLISS_STEP,
  rollStep: ROLL_STEP,
  grace: GRACE,
  shortest: SHORTEST,
  letRing: LET_RING,
} = playback.seconds

interface MarkTiming {
  readonly key: Key
  readonly thirtySecond: number
  readonly full: number
  readonly written?: { readonly seconds: number; readonly dotted: boolean }
  readonly glissTo?: Midi
  readonly tremoloWith?: { readonly midi: Midi; readonly full: number }
  readonly spelled?: SpelledNote
  readonly playback?: FullPlayback
  readonly fromGrace?: number
  readonly tiedGraces?: readonly number[]
}

const ALTER = { sharp: 1, flat: -1, natural: 0 } as const

function trillAbove(spelled: SpelledNote, from: Midi, accidental: TrillAccidental): Midi {
  const letter = LETTERS[(letterIndex(spelled.letter) + 1) % LETTERS.length] ?? 'C'
  const plain = pitchClassOf(note(letter))
  const step = pitchClass(plain - pitchClassOf(spelled))
  return midi(from + step + ALTER[accidental])
}

function neighbour(key: Key, from: Midi, step: 1 | -1): Midi {
  const inKey = new Set(spellScale(key.tonic, keyScale(key)).map((tone) => pitchClassOf(tone.note)))
  for (let m = from + step; ; m += step) if (inKey.has(pitchClass(m))) return midi(m)
}

export const stressOf = (marks: NoteMarks | undefined, playback?: FullPlayback): number =>
  ((marks?.level ?? 100) / 100) *
  (marks?.articulations?.includes('accent')
    ? playback
      ? playback.accentStress / 100
      : ACCENT
    : 1) *
  (marks?.articulations?.includes('marcato') ? MARCATO : 1) *
  (marks?.articulations?.includes('stress') ? STRESS : 1) *
  (marks?.articulations?.includes('unstress') ? UNSTRESS : 1)

export function heldShare(marks: NoteMarks | undefined, playback?: FullPlayback): number {
  const has = (articulation: NonNullable<NoteMarks['articulations']>[number]) =>
    marks?.articulations?.includes(articulation) ?? false
  const { staccatoLength, staccatissimoLength } = playback ?? fullPlayback(undefined)
  return (
    (has('staccato') ? staccatoLength / 100 : 1) *
    (has('staccatissimo') ? staccatissimoLength / 100 : 1) *
    (has('marcato') ? 0.75 : 1) *
    (has('portato') ? 0.75 : 1)
  )
}

export function markedSounds(
  sound: NoteSound,
  given: NoteMarks | undefined,
  timing: MarkTiming,
): NoteSound[] {
  if (!given && timing.fromGrace === undefined) return [sound]
  const marks = given ?? {}
  const has = (articulation: NonNullable<NoteMarks['articulations']>[number]) =>
    marks.articulations?.includes(articulation) ?? false
  let { duration } = sound
  if (has('tenuto')) duration = timing.full
  duration *= heldShare(marks, timing.playback)
  if (breathOf(marks.articulations)) duration -= 2 * timing.thirtySecond
  if (caesuraOf(marks.articulations)) duration /= 2
  if (marks.laissezVibrer) duration = Math.max(duration, LET_RING)
  const main: NoteSound = {
    ...sound,
    duration: Math.max(SHORTEST, duration),
    velocity: sound.velocity * stressOf(marks, timing.playback),
  }

  const leaning = marks.grace?.every((g) => g.appoggiatura) && timing.written
  if (marks.grace && marks.grace.length > 0 && leaning) {
    const taken = timing.written.seconds * (timing.written.dotted ? 2 / 3 : 1 / 2)
    const each = taken / marks.grace.length
    const leans = marks.grace.map((g, i): NoteSound => ({
      ...main,
      midi: g.midi,
      at: main.at + each * i,
      duration: each,
    }))
    const resolved = {
      ...main,
      at: main.at + taken,
      duration: Math.max(SHORTEST, main.duration - taken),
    }
    const tied = marks.grace.length - (timing.fromGrace ?? 0)
    if (timing.fromGrace !== undefined)
      return [
        ...leans.slice(0, tied),
        { ...main, at: main.at + each * tied, duration: main.duration - each * tied },
      ]
    return [...leans, ...ornamented(resolved, marks, timing)]
  }
  const graces = marks.grace ?? []
  const late = Math.max(0, GRACE * graces.length - main.at)
  const early = GRACE * (timing.fromGrace ?? 0) - late
  const held: NoteSound = early
    ? { ...main, at: main.at - early, duration: Math.max(SHORTEST, main.duration + early) }
    : main
  const grace = graces
    .map((g, i): NoteSound => ({
      ...main,
      midi: g.midi,
      at: main.at + late - GRACE * (graces.length - i),
      duration: GRACE,
    }))
    .filter((_, i) => !timing.tiedGraces?.includes(i))
  const partner = timing.tremoloWith
  if (marks.twoNoteTremolo && partner)
    return [...grace, ...twoNoteTremolo(held, partner, marks.twoNoteTremolo, timing)]
  const glissTo = timing.glissTo
  if (marks.glissando && glissTo !== undefined && glissTo !== main.midi)
    return [...grace, ...glissando(held, glissTo, timing)]
  return [...grace, ...ornamented(held, marks, timing)]
}

function glissando(main: NoteSound, to: Midi, { thirtySecond }: MarkTiming): NoteSound[] {
  const step = to > main.midi ? 1 : -1
  const keys: Midi[] = [main.midi]
  for (let m = main.midi + step; m !== to; m += step) if (!isBlackKey(midi(m))) keys.push(midi(m))
  const stride = Math.max(
    1,
    Math.ceil((Math.min(thirtySecond, GLISS_STEP) * keys.length) / main.duration),
  )
  const kept = keys.filter((_, i) => i % stride === 0)
  const each = main.duration / kept.length
  return kept.map((m, i) => ({ ...main, midi: m, at: main.at + i * each, duration: each }))
}

function twoNoteTremolo(
  main: NoteSound,
  partner: NonNullable<MarkTiming['tremoloWith']>,
  strokes: TremoloStrokes,
  { thirtySecond }: MarkTiming,
): NoteSound[] {
  const stroke = thirtySecond * 2 ** (3 - strokes)
  const count = Math.max(2, Math.floor(partner.full / stroke + 1e-9))
  return Array.from({ length: count }, (_, i) => ({
    ...main,
    midi: i % 2 === 0 ? main.midi : partner.midi,
    at: main.at + i * stroke,
    duration: stroke,
  }))
}

function ornamented(main: NoteSound, marks: NoteMarks, timing: MarkTiming): NoteSound[] {
  const { trillAccidental, trillUpper } = marks
  const ornament = marks.ornament ?? (marks.bracket === 'trill-line' ? 'trill' : undefined)
  const { key, thirtySecond, spelled } = timing
  if (!ornament) return [main]
  const tremolo = rollStrokes(ornament)
  const stroke = tremolo ? thirtySecond * 2 ** (3 - tremolo) : thirtySecond
  const strokes = Math.max(1, Math.floor(timing.full / stroke + 1e-9))
  const above =
    ornament === 'trill' && trillAccidental && spelled
      ? trillAbove(spelled, main.midi, trillAccidental)
      : neighbour(key, main.midi, 1)
  const first = trillUpper ? 1 : 0
  const below = neighbour(key, main.midi, -1)
  const stepped = (steps: number): Midi =>
    Array.from({ length: Math.abs(steps) }).reduce<Midi>(
      (at) => neighbour(key, at, steps > 0 ? 1 : -1),
      main.midi,
    )
  const keys: readonly Midi[] = isBaroque(ornament)
    ? baroqueOrnament(ornament).steps.map(stepped)
    : ornament === 'trill'
      ? Array.from({ length: strokes }, (_, i) => ((i + first) % 2 === 0 ? main.midi : above))
      : tremolo
        ? Array.from({ length: strokes }, () => main.midi)
        : ornament === 'mordent'
          ? [main.midi, above, main.midi]
          : ornament === 'long-mordent'
            ? [main.midi, above, main.midi, above, main.midi]
            : ornament === 'lower-mordent'
              ? [main.midi, below, main.midi]
              : ornament === 'inverted-turn' || ornament === 'slashed-turn'
                ? [below, main.midi, above, main.midi]
                : ornament === 'delayed-turn'
                  ? [main.midi, above, main.midi, below, main.midi]
                  : ornament === 'delayed-inverted-turn'
                    ? [main.midi, below, main.midi, above, main.midi]
                    : ornament === 'schleifer'
                      ? [neighbour(key, below, -1), below, main.midi]
                      : [above, main.midi, below, main.midi]
  if (ornament === 'delayed-turn' || ornament === 'delayed-inverted-turn') {
    const held = main.duration / 2
    const each = held / (keys.length - 1)
    return keys.map((m, i) => ({
      ...main,
      midi: m,
      at: i === 0 ? main.at : main.at + held + (i - 1) * each,
      duration: i === 0 ? held : each,
    }))
  }
  const figure = ornament !== 'trill' && !tremolo
  const step = figure && keys.length > strokes ? main.duration / keys.length : stroke
  const fits = keys.filter((_, i) => i * step < main.duration)
  return fits.map((m, i) => ({
    ...main,
    midi: m,
    at: main.at + i * step,
    duration: i === fits.length - 1 ? Math.max(step, main.duration - i * step) : step,
  }))
}

interface Ramp {
  readonly from: number
  readonly to: number
  readonly start: number
  readonly end: number
}

interface Struck {
  readonly tick: Tick
  readonly marks?: NoteMarks | undefined
  readonly index?: number
}

const dynamicOnly = (marks: NoteMarks | undefined): NoteMarks => ({
  ...(marks?.dynamic ? { dynamic: marks.dynamic } : {}),
  ...(marks?.dynamicQualifier ? { dynamicQualifier: marks.dynamicQualifier } : {}),
})

export function loudness(
  notes: readonly PerformanceNote[],
  spans: readonly PlacedSpan[] = [],
  rests: readonly PlacedRest[] = [],
): number[] {
  const levels = notes.map(() => 1)
  const parts = new Set(notes.map(partOf))
  const hairpins = spans.filter((span): span is HairpinSpan & PlacedSpan => span.kind === 'hairpin')
  const voiceOf = (each: { readonly voice?: number | undefined }) => each.voice ?? 1
  const lines = [...parts].flatMap((part) =>
    [...new Set(notes.filter((n) => partOf(n) === part).map(voiceOf))].map((voice) => ({
      part,
      voice,
    })),
  )
  for (const { part, voice } of lines) {
    const heard = (marks: NoteMarks | undefined, own: number) =>
      own === voice || (marks?.dynamic !== undefined && !marks.dynamicVoice)
    const order: Struck[] = [
      ...rests
        .filter(
          (rest) => partOf(rest) === part && rest.marks.dynamic && heard(rest.marks, voiceOf(rest)),
        )
        .map((rest) => ({ tick: rest.startTick, marks: rest.marks })),
      ...notes.flatMap((n, index) =>
        partOf(n) === part && heard(n.marks, voiceOf(n))
          ? [
              voiceOf(n) === voice
                ? { tick: n.startTick, marks: n.marks, index }
                : { tick: n.startTick, marks: dynamicOnly(n.marks) },
            ]
          : [],
      ),
    ].sort((a, b) => a.tick - b.tick)
    const dynamics = new Map<Tick, NoteMarks>()
    for (const { tick, marks, index } of order)
      if (marks?.dynamic && (index !== undefined || !dynamics.has(tick))) dynamics.set(tick, marks)
    const waiting = hairpins
      .filter((span) => partOf(span) === part && (span.voice === undefined || span.voice === voice))
      .sort((a, b) => a.from - b.from)
    let level = 1
    let ramp: Ramp | null = null
    const swell = (before: number, k: number): Ramp | null => {
      let started: Ramp | null = null
      while (waiting[0] && waiting[0].from < before) {
        const span = waiting[0]
        waiting.shift()
        const later = order.slice(k).filter((next) => next.tick > span.from)
        const stop = later.find((next) => next.marks?.dynamic || next.tick >= span.to)
        const end = stop ? Math.min(stop.tick, span.to) : span.to
        const dynamic = stop && stop.tick <= span.to ? stop.marks?.dynamic : undefined
        const open = level * (1 + (OPEN_HAIRPIN[span.form] - 1) * hairpinSpread(span))
        const target = dynamic && (playOf(dynamic).strike ?? playOf(dynamic).level)
        const along =
          target !== undefined &&
          stop?.marks?.dynamicQualifier !== 'subito' &&
          (span.form === 'cresc' ? target > level : target < level)
        const to = span.niente && span.form === 'dim' ? 0 : along ? target : open
        started = { from: level, to, start: span.from, end }
      }
      return started
    }
    for (const [k, here] of order.entries()) {
      const marks = dynamics.get(here.tick)
      ramp = swell(here.tick, k) ?? ramp
      if (ramp && here.tick > ramp.start) {
        const done = here.tick >= ramp.end
        level = done
          ? ramp.to
          : ramp.from + ((ramp.to - ramp.from) * (here.tick - ramp.start)) / (ramp.end - ramp.start)
        if (done) ramp = null
      }
      const play = marks?.dynamic ? playOf(marks.dynamic) : {}
      const struck = play.strike ?? level * (play.stress ?? 1)
      if (play.level !== undefined) level = play.level
      ramp = swell(here.tick + 1, k + 1) ?? ramp
      if (here.index !== undefined)
        levels[here.index] = play.level !== undefined && play.strike === undefined ? level : struck
    }
  }
  return softened(notes, levels)
}

function softened(notes: readonly PerformanceNote[], levels: number[]): number[] {
  const switches = notes
    .flatMap((n) =>
      n.marks?.expression === 'una-corda' || n.marks?.expression === 'tre-corde'
        ? [{ tick: n.startTick, soft: n.marks.expression === 'una-corda' }]
        : [],
    )
    .sort((a, b) => a.tick - b.tick)
  if (switches.length === 0) return levels
  return levels.map((level, i) => {
    const tick = notes[i]?.startTick ?? 0
    return switches.findLast((each) => each.tick <= tick)?.soft ? level * UNA_CORDA : level
  })
}

export function rollOffsets(notes: readonly PerformanceNote[]): number[] {
  return notes.map((n) => {
    if (!n.marks?.arpeggio || n.marks.arpeggio === 'nonarp') return 0
    const down = n.marks.arpeggio === 'down'
    const before = notes.filter(
      (other) =>
        other.marks?.arpeggio &&
        other.marks.arpeggio !== 'nonarp' &&
        other.hand === n.hand &&
        other.startTick === n.startTick &&
        (down ? other.midi > n.midi : other.midi < n.midi),
    )
    return +(before.length * ROLL_STEP).toFixed(3)
  })
}

export function tremoloPartners(notes: readonly PerformanceNote[]): (number | undefined)[] {
  return notes.map((n) => {
    if (!n.marks?.twoNoteTremolo) return undefined
    const later = notes.flatMap((other, index) =>
      other.hand === n.hand && other.staff === n.staff && other.startTick > n.startTick
        ? [{ other, index }]
        : [],
    )
    const next = Math.min(...later.map(({ other }) => other.startTick))
    return later
      .filter(({ other }) => other.startTick === next)
      .sort((a, b) => Math.abs(a.other.midi - n.midi) - Math.abs(b.other.midi - n.midi))[0]?.index
  })
}

export function glissandoTargets(notes: readonly PerformanceNote[]): (Midi | undefined)[] {
  return notes.map((n) => {
    if (!n.marks?.glissando) return undefined
    const later = notes.filter(
      (other) => other.hand === n.hand && other.staff === n.staff && other.startTick > n.startTick,
    )
    const next = Math.min(...later.map((other) => other.startTick))
    return later
      .filter((other) => other.startTick === next)
      .sort((a, b) => Math.abs(a.midi - n.midi) - Math.abs(b.midi - n.midi))[0]?.midi
  })
}
