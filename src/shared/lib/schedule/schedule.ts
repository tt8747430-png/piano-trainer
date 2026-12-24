import {
  fullPlayback,
  widenedLevel,
  type NoteHand,
  type Performance,
  type PerformanceNote,
} from '@/shared/lib/arrangement'
import {
  isCompound,
  QUARTER_TONE_CENTS,
  MICROTONE_CENTS,
  swingOf,
  TICKS_PER_BEAT,
  type Midi,
  type Tick,
  type OtherVoice,
  type PitchedInstrument,
} from '@/shared/lib/music'
import {
  barClicks,
  barGrid,
  checkedTempo,
  countInBeats,
  secondsFor,
  type BarsInMeter,
} from './grid'
import { clickLevel, voicedClick, type ClickVoicing } from './click-voice'
import { joinedNotes } from './legato'
import { glissandoTargets, loudness, markedSounds, rollOffsets, tremoloPartners } from './marks'
import { pedalHeld, pedalSpans } from './pedal-marks'
import {
  emphasised,
  espressivoLevels,
  rubatoEasings,
  voiceBalance,
  type Espressivo,
  type Rubato,
} from './feel'
import { isSwung, SWING_SHARE, swungBy, writtenShare, type SwingFeel } from './swing'
import { tempoWarp } from './tempo-marks'

export const HANDS = ['both', 'rh', 'lh'] as const
export type Hands = (typeof HANDS)[number]
export type Audible = Readonly<Record<NoteHand, boolean>>

const AUDIBLE: Readonly<Record<Hands, Audible>> = {
  both: { rh: true, lh: true, staff: true },
  rh: { rh: true, lh: false, staff: true },
  lh: { rh: false, lh: true, staff: true },
}

export const audibleHands = (hands: Hands): Audible => AUDIBLE[hands]

export const TEMPO_RANGE = { min: 10, max: 600 } as const

export interface NoteSound {
  readonly kind: 'note'
  readonly midi: Midi
  readonly at: number
  readonly duration: number
  readonly velocity: number
  readonly held?: number
  readonly part?: NoteHand
  readonly staff?: number
  readonly voice?: OtherVoice
  readonly instrument?: PitchedInstrument
  readonly cents?: number
}

export const DRUM_KITS = ['sticks', 'brushes'] as const
export type DrumKit = (typeof DRUM_KITS)[number]
export type KitPiece =
  | 'kick'
  | 'snare'
  | 'rim'
  | 'hatClosed'
  | 'hatOpen'
  | 'hatPedal'
  | 'ride'
  | 'rideBell'
  | 'crash'
  | 'tomHigh'
  | 'tomMid'
  | 'tomFloor'

export interface DrumSound {
  readonly kind: 'drum'
  readonly at: number
  readonly piece: KitPiece
  readonly velocity: number
  readonly kit?: DrumKit
}
export type ClickVoice = 'click' | 'beep' | 'kick' | 'snare' | 'hat'

export interface ClickSound {
  readonly kind: 'click'
  readonly at: number
  readonly accent: boolean
  readonly voice?: ClickVoice
  readonly gain?: number
}
interface PedalSound {
  readonly kind: 'pedal'
  readonly at: number
  readonly down: boolean
}
export type Sound = NoteSound | ClickSound | PedalSound | DrumSound

interface ScheduleOptions {
  readonly tempo: number
  readonly hands: Audible
  readonly fromTick?: Tick
  readonly toTick?: Tick
  readonly countIn?: boolean
  readonly metronome?: boolean
  readonly clicks?: boolean
  readonly voicing?: ClickVoicing
  readonly swing?: SwingFeel
  readonly espressivo?: Espressivo
  readonly balance?: boolean
  readonly rubato?: Rubato
  readonly finalGap?: number
}

interface Cue {
  readonly beatGroup: number
  readonly tick: Tick
  readonly at: number
}

export interface BeatTime {
  readonly tick: Tick
  readonly reached: number
  readonly at: number
}

export interface Scheduled {
  readonly sounds: readonly Sound[]
  readonly cues: readonly Cue[]
  readonly end: number
  readonly fromTick: Tick
  readonly toTick: Tick
  readonly musicStart: number
  readonly beats: readonly BeatTime[]
  readonly counts: readonly number[]
}

const SHORTEST_NOTE = 0.15
const SHORTEST_ALONE = 0.35
const LEGATO = 0.95
const JOINED = 1.03

export const isAudible = (n: PerformanceNote, hands: Audible): boolean =>
  hands[n.hand] && n.silent !== true

function swungOnGrid(music: BarsInMeter, tick: Tick, share: number): number {
  const index = Math.max(
    0,
    music.bars.findLastIndex((bar) => bar.startTick <= tick),
  )
  const origin = barGrid(music, index).start
  return origin + swungBy(tick - origin, share)
}

function swungSixteenth(tick: Tick, share: number): number {
  const half = TICKS_PER_BEAT / 2
  const start = Math.floor(tick / half) * half
  return start + swungBy((tick - start) * 2, share) / 2
}

export function placement(
  performance: Pick<Performance, 'meter' | 'bars' | 'notes' | 'timing'>,
  swing: SwingFeel | undefined,
  tempo = 90,
): (tick: Tick) => number {
  if (isCompound(performance.meter)) return (tick) => tick
  const asked = swing !== undefined && isSwung(swing)
  const played = SWING_SHARE[asked ? swing : 'medium']
  const marks = (performance.timing ?? performance.notes)
    .flatMap((n) => (n.marks?.swing ? [{ tick: n.startTick, swing: n.marks.swing }] : []))
    .sort((a, b) => a.tick - b.tick)
  if (marks.length === 0)
    return asked ? (tick) => swungOnGrid(performance, tick, played) : (tick) => tick
  return (tick) => {
    const region =
      marks.findLast((mark) => mark.tick <= tick)?.swing ?? (asked ? 'eighths' : 'straight')
    const written = swingOf(region)
    if (!written) return tick
    const share =
      written.strength === 'medium' ? played : writtenShare(written.unit, written.strength, tempo)
    return written.unit === 'eighths'
      ? swungOnGrid(performance, tick, share)
      : swungSixteenth(tick, share)
  }
}

const DOWNBEAT = 1.08
const STRONG_BEAT = 1.04
const OFF_BEAT = 0.96

function metricEmphasis(music: BarsInMeter): (tick: Tick) => number {
  return (tick) => {
    const index = music.bars.findLastIndex((bar) => bar.startTick <= tick)
    if (index < 0) return 1
    const { start, beats } = barGrid(music, index)
    const into = tick - start
    if (into === 0) return DOWNBEAT
    const beat = beats.find((each) => each.tick === into)
    return beat ? (beat.accent ? STRONG_BEAT : 1) : OFF_BEAT
  }
}

const isDotted = (ticks: Tick): boolean => {
  const plain = (ticks * 2) / 3
  return Number.isInteger(Math.log2(plain / (TICKS_PER_BEAT / 16)))
}

const keyAt = (performance: Performance, tick: Tick) =>
  performance.bars.findLast((bar) => bar.startTick <= tick)?.key ?? performance.key

type Placing = Pick<ScheduleOptions, 'tempo' | 'swing' | 'rubato'>

function placer(performance: Performance, { tempo, swing, rubato = 'meccanico' }: Placing) {
  const swung = placement(performance, swing, checkedTempo(tempo))
  const warp = tempoWarp(
    performance.timing ?? performance.notes,
    performance.bars[0]?.tempo,
    rubatoEasings(performance, rubato),
    (performance.liveTempo ?? []).map(({ tick, until, factor }) => ({
      tick,
      until,
      target: factor,
    })),
  )
  return (tick: Tick) => warp(swung(tick))
}

export const secondsAt = (performance: Performance, tick: Tick, placing: Placing): number =>
  secondsFor(placer(performance, placing)(tick), checkedTempo(placing.tempo))

function beatTicks({ bars }: Performance, fromTick: Tick, toTick: Tick): Tick[] {
  const inside = bars.flatMap(({ startTick }, index) => {
    const end = Math.min(bars[index + 1]?.startTick ?? toTick, toTick)
    const beats = Math.max(0, Math.ceil((end - startTick) / TICKS_PER_BEAT))
    return Array.from({ length: beats }, (_, beat) => startTick + beat * TICKS_PER_BEAT)
  })
  return [fromTick, ...inside.filter((tick) => tick > fromTick && tick < toTick), toTick]
}

export function schedule(performance: Performance, options: ScheduleOptions): Scheduled {
  const { hands, fromTick = 0, toTick = performance.totalTicks } = options
  const tempo = checkedTempo(options.tempo)
  const { espressivo = 'senza' } = options
  const place = placer(performance, options)
  const pedal = pedalHeld(performance.pedal)
  const counted = options.countIn ? countInBeats(performance, fromTick) : []
  const musicStart = secondsFor(place(fromTick) - place(counted[0]?.tick ?? fromTick), tempo)
  const finalGap = options.finalGap ?? 0
  const gaps = finalGap
    ? performance.bars.flatMap((bar, i) => {
        const next = performance.bars[i + 1]
        return bar.barline === 'final' && next && next.startTick > fromTick ? [next.startTick] : []
      })
    : []
  const gapsBy = (reached: (gap: Tick) => boolean) => finalGap * gaps.filter(reached).length
  const at = (tick: Tick) =>
    musicStart + secondsFor(place(tick) - place(fromTick), tempo) + gapsBy((gap) => gap <= tick)
  const till = (tick: Tick) =>
    musicStart + secondsFor(place(tick) - place(fromTick), tempo) + gapsBy((gap) => gap < tick)
  const clicked = options.clicks !== false
  const { voicing } = options
  const countIn: Sound[] = clicked
    ? counted.flatMap(({ tick, accent }): Sound[] =>
        voicing
          ? voicedClick(at(tick), accent ? 'downbeat' : 'normal', voicing.sound)
          : [{ kind: 'click', at: at(tick), accent }],
      )
    : []
  const inPass = (tick: Tick) => tick >= fromTick && tick < toTick

  const heard = (n: PerformanceNote) =>
    inPass(n.startTick) || (n.startTick < fromTick && n.startTick + n.durationTicks > fromTick)
  const playback = fullPlayback(performance.playback)
  const levels = loudness(performance.notes, performance.spans, performance.rests).map((level) =>
    widenedLevel(level, playback),
  )
  const emphasis = emphasised(espressivo) ? metricEmphasis(performance) : () => 1
  const shaped = espressivoLevels(performance, espressivo)
  const balanced = options.balance ? voiceBalance(performance.notes) : []
  const rolls = rollOffsets(performance.notes)
  const glissTo = glissandoTargets(performance.notes)
  const partners = tremoloPartners(performance.notes)
  const inTremolo = new Set(partners.filter((index) => index !== undefined))
  const thirtySecond = secondsFor(TICKS_PER_BEAT / 8, tempo)
  const joined = joinedNotes(performance.notes, performance.spans)
  const played: Sound[] = performance.notes.flatMap((n, i) => {
    if (!heard(n) || !isAudible(n, hands)) return []
    const partner = partners[i] === undefined ? undefined : performance.notes[partners[i]]
    if (inTremolo.has(i) && n.startTick >= fromTick) return []
    const start = Math.max(fromTick, n.startTick)
    const released = pedal(n.startTick, n.startTick + n.durationTicks) ?? 0
    const written = Math.min(n.startTick + n.durationTicks, toTick)
    const end = Math.min(Math.max(written, released), toTick)
    const full = till(end) - at(start)
    const length = (seconds: number) =>
      Math.max(SHORTEST_NOTE, seconds * (joined.has(i) ? JOINED : LEGATO))
    const sound = {
      kind: 'note' as const,
      midi: n.midi,
      at: at(start) + (rolls[i] ?? 0),
      duration: length(full),
      ...(end > written ? { held: length(till(written) - at(start)) } : {}),
      velocity:
        n.velocity *
        (levels[i] ?? 1) *
        emphasis(n.startTick) *
        (shaped[i] ?? 1) *
        (balanced[i] ?? 1),
      part: n.hand,
      ...(n.staff === undefined ? {} : { staff: n.staff }),
      ...(n.instrument ? { instrument: n.instrument } : {}),
      ...(n.voice ? { voice: n.voice } : {}),
      ...(n.marks?.quarter ? { cents: n.marks.quarter * QUARTER_TONE_CENTS } : {}),
      ...(n.marks?.microtone ? { cents: MICROTONE_CENTS[n.marks.microtone] } : {}),
    }
    const marks = n.startTick >= fromTick ? n.marks : undefined
    const to = glissTo[i]
    return markedSounds(sound, marks, {
      playback,
      key: keyAt(performance, n.startTick),
      spelled: n.spelled,
      thirtySecond,
      full,
      written: { seconds: till(written) - at(start), dotted: isDotted(n.durationTicks) },
      ...(to === undefined ? {} : { glissTo: to }),
      ...(partner && partner.startTick < toTick
        ? {
            tremoloWith: {
              midi: partner.midi,
              full: till(Math.min(partner.startTick + partner.durationTicks, toTick)) - at(start),
            },
          }
        : {}),
    })
  })

  const metronome: Sound[] =
    options.metronome && clicked
      ? performance.bars.flatMap((bar, index) => {
          const grid = barGrid(performance, index)
          return barClicks(performance, index).flatMap(({ tick, accent }): Sound[] => {
            if (!inPass(tick)) return []
            if (!voicing) return [{ kind: 'click', at: at(tick), accent }]
            const beat = grid.beats.findIndex((each) => grid.start + each.tick === tick)
            const meter = bar.meter ?? performance.meter
            const level = clickLevel(beat, accent, meter, voicing)
            return level === 'silent' ? [] : voicedClick(at(tick), level, voicing.sound)
          })
        })
      : []

  const cues = performance.beatGroups.flatMap((group, beatGroup) =>
    inPass(group.tick) ? [{ beatGroup, tick: group.tick, at: at(group.tick) }] : [],
  )

  return {
    sounds: [
      ...countIn,
      ...oneVoiceAKey(played),
      ...pedalSounds(performance, fromTick, toTick, at),
      ...metronome,
    ].sort((a, b) => a.at - b.at),
    cues,
    end: at(toTick),
    fromTick,
    toTick,
    musicStart,
    beats: beatTicks(performance, fromTick, toTick).map((tick) => ({
      tick,
      reached: till(tick),
      at: at(tick),
    })),
    counts: counted.map(({ tick }) => at(tick)),
  }
}

function oneVoiceAKey(sounds: readonly Sound[]): Sound[] {
  const next = new Map<NoteSound, number>()
  const byKey = new Map<string, NoteSound[]>()
  for (const sound of sounds) {
    if (sound.kind !== 'note') continue
    const key = `${sound.instrument ?? 'piano'}:${sound.midi}`
    byKey.set(key, [...(byKey.get(key) ?? []), sound])
  }
  for (const struck of byKey.values()) {
    struck.sort((a, b) => a.at - b.at)
    struck.forEach((sound, i) => {
      const after = struck.slice(i + 1).find((later) => later.at > sound.at)
      if (after && sound.at + sound.duration > after.at) next.set(sound, after.at)
    })
  }
  return sounds.map((sound) => {
    if (sound.kind !== 'note') return sound
    const until = next.get(sound)
    if (until === undefined) return sound
    const duration = until - sound.at
    const { held, ...rest } = sound
    return { ...rest, duration, ...(held !== undefined && held < duration ? { held } : {}) }
  })
}

function pedalSounds(
  performance: Pick<Performance, 'pedal'>,
  fromTick: Tick,
  toTick: Tick,
  at: (tick: Tick) => number,
): PedalSound[] {
  const sound = (tick: Tick, down: boolean): PedalSound => ({ kind: 'pedal', at: at(tick), down })
  const spans = pedalSpans(performance.pedal)
  const downAt = (tick: Tick) => spans.some((span) => tick >= span.from && tick < span.to)
  const events = performance.pedal.filter(({ tick }) => tick > fromTick && tick < toTick)
  return [
    ...(downAt(fromTick) ? [sound(fromTick, true)] : []),
    ...events.flatMap(({ tick, kind }) =>
      kind === 'change' ? [sound(tick, false), sound(tick, true)] : [sound(tick, kind === 'down')],
    ),
    ...(toTick > fromTick && downAt(toTick - 1) ? [sound(toTick, false)] : []),
  ]
}

export function beatGroupSounds(
  performance: Performance,
  beatGroup: number,
  options: { readonly tempo: number; readonly hands: Audible },
): NoteSound[] {
  const tempo = checkedTempo(options.tempo)
  const group = performance.beatGroups[beatGroup]
  if (!group) return []
  return group.notes.flatMap((index) => {
    const n = performance.notes[index]
    if (!n || !isAudible(n, options.hands)) return []
    return [
      {
        kind: 'note',
        midi: n.midi,
        at: 0,
        duration: Math.max(SHORTEST_ALONE, secondsFor(n.durationTicks, tempo)),
        velocity: n.velocity,
        part: n.hand,
        ...(n.staff === undefined ? {} : { staff: n.staff }),
        ...(n.instrument ? { instrument: n.instrument } : {}),
        ...(n.voice ? { voice: n.voice } : {}),
        ...(n.marks?.quarter ? { cents: n.marks.quarter * QUARTER_TONE_CENTS } : {}),
        ...(n.marks?.microtone ? { cents: MICROTONE_CENTS[n.marks.microtone] } : {}),
      },
    ]
  })
}

export function sampledSounds(performance: Pick<Performance, 'notes'>): NoteSound[] {
  const sounds = new Map<string, NoteSound>()
  for (const n of performance.notes) {
    if (!n.instrument || n.instrument === 'piano' || n.silent) continue
    const key = `${n.instrument}:${n.midi}:${n.velocity}`
    if (!sounds.has(key))
      sounds.set(key, {
        kind: 'note',
        midi: n.midi,
        at: 0,
        duration: 0,
        velocity: n.velocity,
        instrument: n.instrument,
      })
  }
  return [...sounds.values()]
}

export const sampledNotes = (sounds: readonly Sound[]): NoteSound[] =>
  sounds.filter(
    (sound): sound is NoteSound =>
      sound.kind === 'note' && sound.instrument !== undefined && sound.instrument !== 'piano',
  )

export function untilNextBeatGroup(
  performance: Performance,
  beatGroup: number,
  options: { readonly tempo: number; readonly swing?: SwingFeel },
): number {
  const place = placement(performance, options.swing, options.tempo)
  const tick = performance.beatGroups[beatGroup]?.tick ?? 0
  const next = performance.beatGroups[beatGroup + 1]?.tick ?? tick + TICKS_PER_BEAT
  return secondsFor(place(next) - place(tick), options.tempo)
}
