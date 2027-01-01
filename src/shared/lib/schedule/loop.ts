import { countClick, type ClickVoicing } from './click-voice'
import { countInBeats, secondsFor } from './grid'
import type { Performance } from '@piano/music/arrangement'
import { barTicks, TICKS_PER_BEAT, type Tick } from '@piano/music'
import { passTickAt } from './playhead'
import { schedule, type Audible, type Scheduled, type Sound } from './schedule'
import type { Espressivo, Rubato } from './feel'
import type { SwingFeel } from './swing'

export type RestBetween = number | 'bar'

export interface SpeedUp {
  readonly step: number
  readonly until: number
}

export interface LoopOptions {
  readonly hands: Audible
  readonly tempo: number
  readonly range: { readonly from: Tick; readonly to: Tick }
  readonly fromTick: Tick
  readonly speedUp?: SpeedUp | undefined
  readonly countIn?: boolean
  readonly metronome?: boolean
  readonly voicing?: ClickVoicing | undefined
  readonly clicks?: boolean
  readonly swing?: SwingFeel
  readonly espressivo?: Espressivo
  readonly balance?: boolean
  readonly finalGap?: number
  readonly rubato?: Rubato
  readonly rest?: RestBetween
  readonly restSilent?: boolean
  readonly once?: boolean
}

export interface Pass extends Scheduled {
  readonly start: number
  readonly tempo: number
}

interface Loop {
  readonly performance: Performance
  readonly options: LoopOptions
  readonly passes: readonly Pass[]
  readonly queued: number
}

const LOOP_LEAD = 0.5

const LATE_START = 0.1

const endOf = (pass: Pass): number => pass.start + pass.end

function restBeats(performance: Performance, from: Tick, rest: RestBetween) {
  if (rest !== 'bar')
    return {
      length: rest * TICKS_PER_BEAT,
      beats: Array.from({ length: rest }, (_, beat) => ({
        tick: beat * TICKS_PER_BEAT,
        accent: beat === 0,
      })),
    }
  const bar = performance.bars.findLast((each) => each.startTick <= from)
  const length = barTicks(bar?.meter ?? performance.meter)
  return {
    length,
    beats: countInBeats(performance, from).map(({ tick, accent }) => ({
      tick: tick - from + length,
      accent,
    })),
  }
}

function rested(
  pass: Scheduled,
  performance: Performance,
  { range, rest = 0, restSilent, clicks, voicing }: LoopOptions,
  tempo: number,
): Scheduled {
  if (rest === 0) return pass
  const { length, beats } = restBeats(performance, range.from, rest)
  const lead = secondsFor(length, tempo)
  const counts = beats.map(({ tick }) => secondsFor(tick, tempo))
  const later = <T extends { readonly at: number }>(timed: T): T => ({
    ...timed,
    at: timed.at + lead,
  })
  const ticks: Sound[] =
    clicks === false || restSilent
      ? []
      : beats.flatMap(({ tick, accent }) => countClick(secondsFor(tick, tempo), accent, voicing))
  return {
    ...pass,
    sounds: [...ticks, ...pass.sounds.map(later)],
    cues: pass.cues.map(later),
    end: pass.end + lead,
    musicStart: pass.musicStart + lead,
    beats: pass.beats.map((beat) => ({ ...later(beat), reached: beat.reached + lead })),
    counts: [...counts, ...pass.counts.map((at) => at + lead)],
  }
}

function passAt(
  performance: Performance,
  options: LoopOptions,
  index: number,
  start: number,
): Pass {
  const first = index === 0
  const tempo = options.speedUp
    ? Math.min(options.speedUp.until, options.tempo + index * options.speedUp.step)
    : options.tempo
  const scheduled = schedule(performance, {
    tempo,
    hands: options.hands,
    fromTick: first ? options.fromTick : options.range.from,
    toTick: options.range.to,
    countIn: first && options.countIn === true,
    metronome: options.metronome === true,
    ...(options.voicing ? { voicing: options.voicing } : {}),
    clicks: options.clicks !== false,
    swing: options.swing ?? 'straight',
    ...(options.espressivo ? { espressivo: options.espressivo } : {}),
    ...(options.rubato ? { rubato: options.rubato } : {}),
    ...(options.balance ? { balance: true } : {}),
    ...(options.finalGap ? { finalGap: options.finalGap } : {}),
  })
  return {
    ...(first ? scheduled : rested(scheduled, performance, options, tempo)),
    start,
    tempo,
  }
}

export const startLoop = (performance: Performance, options: LoopOptions, start: number): Loop => ({
  performance,
  options,
  passes: [passAt(performance, options, 0, start)],
  queued: 1,
})

export function advanceLoop(loop: Loop, time: number): Loop {
  const last = loop.passes.at(-1)
  const next =
    !loop.options.once && last && time >= endOf(last) - LOOP_LEAD
      ? [
          passAt(
            loop.performance,
            loop.options,
            loop.queued,
            Math.max(endOf(last), time + LATE_START),
          ),
        ]
      : []
  const passes = [...loop.passes.filter((pass) => endOf(pass) > time), ...next]
  return next.length === 0 && passes.length === loop.passes.length
    ? loop
    : { ...loop, passes, queued: loop.queued + next.length }
}

export const loopOver = (loop: Loop): boolean => loop.passes.length === 0

export function beatGroupAt(loop: Loop, time: number): number | null {
  let sounding: number | null = null
  for (const pass of loop.passes) {
    for (const cue of pass.cues) if (pass.start + cue.at <= time) sounding = cue.beatGroup
  }
  return sounding
}

export function tempoAt(loop: Loop, time: number): number | null {
  return loop.passes.findLast((pass) => pass.start <= time)?.tempo ?? null
}

export function countAt(loop: Loop, time: number): number | null {
  for (const pass of loop.passes) {
    if (time >= pass.start + pass.musicStart) continue
    const sounding = pass.counts.findLastIndex((at) => pass.start + at <= time)
    if (sounding >= 0) return pass.counts.length - sounding
  }
  return null
}

export function tickAt(loop: Loop, time: number): Tick | null {
  const pass = loop.passes.findLast((each) => each.start + (each.cues[0]?.at ?? Infinity) <= time)
  return pass ? passTickAt(pass, time - pass.start) : null
}
