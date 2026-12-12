import type { PerformanceNote } from '@/shared/lib/arrangement'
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
  type Paired,
} from '@/shared/lib/music'
import { partOf } from './legato'
import type { NoteSound } from './schedule'

const LEVEL = {
  pppp: 0.3,
  ppp: 0.4,
  pp: 0.5,
  p: 0.7,
  mp: 0.85,
  mf: 1,
  f: 1.25,
  ff: 1.5,
  fff: 1.75,
  ffff: 2,
} as const

const DYNAMIC_PLAY: Readonly<
  Record<
    Exclude<Dynamic, Paired>,
    { readonly level?: number; readonly stress?: number; readonly strike?: number }
  >
> = {
  pppp: { level: LEVEL.pppp },
  ppp: { level: LEVEL.ppp },
  pp: { level: LEVEL.pp },
  p: { level: LEVEL.p },
  mp: { level: LEVEL.mp },
  mf: { level: LEVEL.mf },
  f: { level: LEVEL.f },
  ff: { level: LEVEL.ff },
  fff: { level: LEVEL.fff },
  ffff: { level: LEVEL.ffff },
  sf: { stress: 1.5 },
  sfz: { stress: 1.5 },
  fz: { stress: 1.5 },
  ffz: { stress: 1.8 },
  mfz: { stress: 1.3 },
  sffz: { stress: 1.8 },
  rf: { stress: 1.35 },
  rfz: { stress: 1.35 },
  rffz: { stress: 1.6 },
  sfp: { strike: LEVEL.ff, level: LEVEL.p },
  sfpp: { strike: LEVEL.ff, level: LEVEL.pp },
}
const playOf = (dynamic: Dynamic) => {
  if (!isPaired(dynamic)) return DYNAMIC_PLAY[dynamic]
  const parts = pairedLevels(dynamic)
  return parts ? { strike: LEVEL[parts[0]], level: LEVEL[parts[1]] } : {}
}
export const dynamicLevel = (dynamic: Dynamic): number => {
  const play = playOf(dynamic)
  return play.level ?? play.strike ?? 1
}

const ACCENT = 1.3
const MARCATO = 1.4
const STRESS = 1.15
const GLISS_STEP = 0.05
const UNSTRESS = 0.85
const OPEN_HAIRPIN = { cresc: 1.25, dim: 0.8 } as const
const hairpinSpread = (marks: NoteMarks): number =>
  marks.hairpinPoco ? 0.5 : marks.hairpinMolto ? 2 : 1
const ROLL_STEP = 0.03
const GRACE = 0.06
const SHORTEST = 0.06
const LET_RING = 3

interface MarkTiming {
  readonly key: Key
  readonly thirtySecond: number
  readonly full: number
  readonly written?: { readonly seconds: number; readonly dotted: boolean }
  readonly glissTo?: Midi
  readonly tremoloWith?: { readonly midi: Midi; readonly full: number }
  readonly spelled?: SpelledNote
}

const ALTER = { sharp: 1, flat: -1, natural: 0 } as const

function trillAbove(spelled: SpelledNote, from: Midi, accidental: TrillAccidental): Midi {
  const letter = LETTERS[(letterIndex(spelled.letter) + 1) % LETTERS.length] ?? 'C'
  const plain = pitchClassOf(note(letter))
  const step = (plain - pitchClassOf(spelled) + 12) % 12
  return midi(from + step + ALTER[accidental])
}

function neighbour(key: Key, from: Midi, step: 1 | -1): Midi {
  const inKey = new Set(spellScale(key.tonic, keyScale(key)).map((tone) => pitchClassOf(tone.note)))
  for (let m = from + step; ; m += step) if (inKey.has(pitchClass(m))) return midi(m)
}

export const stressOf = (marks: NoteMarks | undefined): number =>
  ((marks?.level ?? 100) / 100) *
  (marks?.articulations?.includes('accent') ? ACCENT : 1) *
  (marks?.articulations?.includes('marcato') ? MARCATO : 1) *
  (marks?.articulations?.includes('stress') ? STRESS : 1) *
  (marks?.articulations?.includes('unstress') ? UNSTRESS : 1)

export function heldShare(marks: NoteMarks | undefined): number {
  const has = (articulation: NonNullable<NoteMarks['articulations']>[number]) =>
    marks?.articulations?.includes(articulation) ?? false
  return (
    (has('staccato') ? 1 / 2 : 1) *
    (has('staccatissimo') ? 1 / 4 : 1) *
    (has('marcato') ? 0.75 : 1) *
    (has('portato') ? 0.75 : 1)
  )
}

export function markedSounds(
  sound: NoteSound,
  marks: NoteMarks | undefined,
  timing: MarkTiming,
): NoteSound[] {
  if (!marks) return [sound]
  const has = (articulation: NonNullable<NoteMarks['articulations']>[number]) =>
    marks.articulations?.includes(articulation) ?? false
  let { duration } = sound
  if (has('tenuto')) duration = timing.full
  duration *= heldShare(marks)
  if (breathOf(marks.articulations)) duration -= 2 * timing.thirtySecond
  if (caesuraOf(marks.articulations)) duration /= 2
  if (marks.laissezVibrer) duration = Math.max(duration, LET_RING)
  const main: NoteSound = {
    ...sound,
    duration: Math.max(SHORTEST, duration),
    velocity: sound.velocity * stressOf(marks),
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
    return [...leans, ...ornamented(resolved, marks, timing)]
  }
  const grace = (marks.grace ?? []).map((g, i, all): NoteSound => ({
    ...main,
    midi: g.midi,
    at: Math.max(0, main.at - GRACE * (all.length - i)),
    duration: GRACE,
  }))
  const partner = timing.tremoloWith
  if (marks.twoNoteTremolo && partner)
    return [...grace, ...twoNoteTremolo(main, partner, marks.twoNoteTremolo, timing)]
  const glissTo = timing.glissTo
  if (marks.glissando && glissTo !== undefined && glissTo !== main.midi)
    return [...grace, ...glissando(main, glissTo, timing)]
  return [...grace, ...ornamented(main, marks, timing)]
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
  const { ornament, trillAccidental, trillUpper } = marks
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
  const keys: readonly Midi[] =
    ornament === 'trill'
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
                : [above, main.midi, below, main.midi]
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

export function loudness(notes: readonly PerformanceNote[]): number[] {
  const levels = notes.map(() => 1)
  const parts = new Set(notes.map(partOf))
  for (const part of parts) {
    const order = notes
      .map((n, i) => ({ n, i }))
      .filter(({ n }) => partOf(n) === part)
      .sort((a, b) => a.n.startTick - b.n.startTick)
    let level = 1
    let ramp: { from: number; to: number; start: number; end: number } | null = null
    for (const [k, { n, i }] of order.entries()) {
      const marks = n.marks
      if (ramp && n.startTick > ramp.start) {
        const done = n.startTick >= ramp.end
        level = done
          ? ramp.to
          : ramp.from +
            ((ramp.to - ramp.from) * (n.startTick - ramp.start)) / (ramp.end - ramp.start)
        if (done) ramp = null
      }
      const play = marks?.dynamic ? playOf(marks.dynamic) : {}
      const struck = play.strike ?? level * (play.stress ?? 1)
      if (play.level !== undefined) level = play.level
      if (marks?.hairpin === 'cresc' || marks?.hairpin === 'dim') {
        const later = order.slice(k + 1).filter(({ n: next }) => next.startTick > n.startTick)
        const stop = later.find(({ n: next }) => next.marks?.dynamic || next.marks?.hairpin)
        const end = stop?.n.startTick ?? later.at(-1)?.n.startTick
        const dynamic = stop?.n.marks?.dynamic
        const open = level * (1 + (OPEN_HAIRPIN[marks.hairpin] - 1) * hairpinSpread(marks))
        const target = dynamic && (playOf(dynamic).strike ?? playOf(dynamic).level)
        const along =
          target !== undefined &&
          stop?.n.marks?.dynamicQualifier !== 'subito' &&
          (marks.hairpin === 'cresc' ? target > level : target < level)
        const to = marks.niente && marks.hairpin === 'dim' ? 0 : along ? target : open
        ramp = end === undefined ? null : { from: level, to, start: n.startTick, end }
      }
      levels[i] = play.level !== undefined && play.strike === undefined ? level : struck
    }
  }
  return softened(notes, levels)
}

const UNA_CORDA = 0.8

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
