import {
  barClicks,
  LEVEL_GAIN,
  meterBeats,
  parseMeter,
  type BeatLevel,
  type DrumVoice,
  type SoundedLevel,
  type Subdivision,
} from './meter'
import type { ClickSound, DrumSound, KitPiece } from './schedule'

export const METRONOME_METERS = [
  '2/4',
  '3/4',
  '4/4',
  '5/4',
  '6/4',
  '2/2',
  '3/8',
  '5/8',
  '6/8',
  '7/8',
  '9/8',
  '12/8',
] as const
export type MetronomeMeter = string
export const isMetronomeMeter = (value: unknown): value is MetronomeMeter =>
  typeof value === 'string' && parseMeter(value) !== null

export const METRONOME_SOUNDS = ['click', 'beep', 'drum'] as const
export type MetronomeSound = (typeof METRONOME_SOUNDS)[number]

export const BPM_RANGE = { min: 20, max: 300 } as const

export const clampBpm = (bpm: number): number =>
  Math.min(BPM_RANGE.max, Math.max(BPM_RANGE.min, Math.round(bpm)))

const meterOf = (meter: MetronomeMeter) => parseMeter(meter) ?? '4/4'

export const beatsOf = (meter: MetronomeMeter): number => meterBeats(meterOf(meter)).beats.length

export interface MetronomeVoice {
  readonly meter: MetronomeMeter
  readonly sound: MetronomeSound
  readonly levels: readonly BeatLevel[] | null
  readonly subdivision: Subdivision
}

const DRUM_GAIN = { drum: 1, backbeat: 0.9, hat: 0.8, offbeat: 0.55 } as const

const KIT_OF: Readonly<Record<DrumVoice, KitPiece>> = {
  kick: 'kick',
  snare: 'snare',
  hat: 'hatClosed',
}

export const isAccented = (level: SoundedLevel): boolean =>
  level === 'downbeat' || level === 'accent'

export const pulseClick = (
  at: number,
  level: SoundedLevel,
  sound: Exclude<MetronomeSound, 'drum'>,
): ClickSound => ({
  kind: 'click',
  at,
  accent: isAccented(level),
  gain: LEVEL_GAIN[level],
  ...(sound === 'click' ? {} : { voice: sound }),
})

export function beatSounds(
  { meter, sound, levels, subdivision }: MetronomeVoice,
  beat: number,
  secondsPerBeat: number,
): readonly (ClickSound | DrumSound)[] {
  const clicks = barClicks({
    meter: meterOf(meter),
    levels,
    subdivision,
    secondsPerBeat,
    drums: sound === 'drum',
  }).filter((click) => click.beat === beat)
  return clicks.flatMap((click): (ClickSound | DrumSound)[] => {
    const at = click.at - beat * secondsPerBeat
    if (sound !== 'drum') return [pulseClick(at, click.level, sound)]
    const accent = isAccented(click.level)
    return click.voices.map((voice) => ({
      kind: 'drum',
      at,
      piece: KIT_OF[voice],
      velocity:
        voice === 'hat'
          ? click.level === 'sub'
            ? DRUM_GAIN.offbeat
            : DRUM_GAIN.hat
          : accent
            ? DRUM_GAIN.drum
            : DRUM_GAIN.backbeat,
    }))
  })
}

export interface MetronomeBeat {
  readonly at: number
  readonly beat: number
  readonly bar: number
}

export const TRAINER_BARS = [1, 2, 3, 4, 5, 6, 7, 8] as const
type TrainerBars = (typeof TRAINER_BARS)[number]

export interface BarTrainer {
  readonly play: TrainerBars
  readonly mute: TrainerBars
}

export const mutedBar = (bar: number, trainer: BarTrainer | null): boolean =>
  trainer !== null && bar % (trainer.play + trainer.mute) >= trainer.play

export interface MetronomeTime {
  readonly bpm: number
  readonly meter: MetronomeMeter
  readonly bpmAt?: (bar: number) => number
}

const secondsPerBeat = (bpm: number) => 60 / bpm

function after(beat: MetronomeBeat, { bpm, meter, bpmAt }: MetronomeTime): MetronomeBeat {
  const next = (beat.beat + 1) % beatsOf(meter)
  const tempo = bpmAt ? bpmAt(beat.bar) : bpm
  return { at: beat.at + secondsPerBeat(tempo), beat: next, bar: beat.bar + (next === 0 ? 1 : 0) }
}

export function plannedBeats(
  next: MetronomeBeat,
  until: number,
  time: MetronomeTime,
): { readonly beats: readonly MetronomeBeat[]; readonly next: MetronomeBeat } {
  const beats: MetronomeBeat[] = []
  let beat = next
  while (beat.at < until) {
    beats.push(beat)
    beat = after(beat, time)
  }
  return { beats, next: beat }
}

export const beatHeard = (
  planned: readonly MetronomeBeat[],
  now: number,
): MetronomeBeat | undefined => planned.findLast((beat) => beat.at <= now)

const SOON = 0.05

export function goOnFrom(
  heard: MetronomeBeat | undefined,
  now: number,
  time: MetronomeTime,
  meterChanged: boolean,
): MetronomeBeat {
  if (!heard) return { at: now + SOON, beat: 0, bar: 0 }
  const next = after(heard, time)
  const newBar = meterChanged || heard.beat + 1 >= beatsOf(time.meter)
  return {
    at: next.at > now ? next.at : now + SOON,
    beat: newBar ? 0 : next.beat,
    bar: heard.bar + (newBar ? 1 : 0),
  }
}

export function clicksAtVolume(
  sounds: readonly (ClickSound | DrumSound)[],
  volume: number,
): readonly (ClickSound | DrumSound)[] {
  const share = volume / 100
  return sounds.map((sound) =>
    sound.kind === 'click'
      ? { ...sound, gain: (sound.gain ?? 1) * share }
      : { ...sound, velocity: sound.velocity * share },
  )
}
