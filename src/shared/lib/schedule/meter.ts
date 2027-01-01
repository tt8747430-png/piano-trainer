import {
  beatGrouping,
  beatIsDotted,
  isMeter,
  meterGroups,
  meterParts,
  type Meter,
} from '@piano/music'

export const parseMeter = (text: string): Meter | null => {
  const trimmed = text.trim()
  return isMeter(trimmed) ? trimmed : null
}

const starts = (sizes: readonly number[]) =>
  sizes.slice(0, -1).reduce<number[]>((at, size, i) => [...at, (at[i] ?? 0) + size], [0])

export function meterBeats(
  meter: Meter,
  grouping?: readonly number[],
): {
  readonly beats: readonly number[]
  readonly unit: number
  readonly groups: readonly number[]
} {
  const { count, unit } = meterParts(meter)
  if (beatIsDotted(meter))
    return {
      beats: Array.from({ length: count / 3 }, () => 3),
      unit,
      groups: starts(meterGroups(meter)),
    }
  if (unit === 8 || unit === 16) {
    const sizes =
      grouping && grouping.reduce((sum, size) => sum + size, 0) === count
        ? grouping
        : beatGrouping(meter)
    return { beats: Array.from({ length: count }, () => 1), unit, groups: starts(sizes) }
  }
  return { beats: Array.from({ length: count }, () => 1), unit, groups: starts(meterGroups(meter)) }
}

export type BeatLevel = 'downbeat' | 'accent' | 'normal' | 'silent'

export type SoundedLevel = Exclude<BeatLevel, 'silent'> | 'sub'

export const nextLevel = (level: BeatLevel): BeatLevel =>
  level === 'accent'
    ? 'normal'
    : level === 'normal'
      ? 'silent'
      : level === 'silent'
        ? 'accent'
        : 'normal'

function defaultLevels(meter: Meter, grouping?: readonly number[]): BeatLevel[] {
  const { beats, groups } = meterBeats(meter, grouping)
  return beats.map((_, i) => (i === 0 ? 'downbeat' : groups.includes(i) ? 'accent' : 'normal'))
}

export function beatLevels(
  meter: Meter,
  set: readonly BeatLevel[] | null,
  grouping?: readonly number[],
): readonly BeatLevel[] {
  const count = meterBeats(meter, grouping).beats.length
  return set && set.length === count ? set : defaultLevels(meter, grouping)
}

export const SUBDIVISIONS = ['none', '8ths', 'triplets', '16ths', 'swing'] as const
export type Subdivision = (typeof SUBDIVISIONS)[number]

function partsOf(size: number, unit: number, subdivision: Subdivision): readonly number[] {
  const even = (count: number) => Array.from({ length: count }, (_, i) => i / count)
  if (subdivision === 'none') return [0]
  if (size === 3) return subdivision === '16ths' ? even(6) : even(3)
  if (unit >= 8)
    return subdivision === '16ths' ? even(2) : subdivision === 'swing' ? [0, 2 / 3] : [0]
  if (subdivision === '8ths') return even(2)
  if (subdivision === 'triplets') return even(3)
  if (subdivision === '16ths') return even(4)
  return [0, 2 / 3]
}

export type DrumVoice = 'kick' | 'snare' | 'hat'

export interface BarClick {
  readonly at: number
  readonly beat: number
  readonly level: SoundedLevel
  readonly voices: readonly DrumVoice[]
}

function groove(beats: number, groups: readonly number[], beat: number): DrumVoice | null {
  if (beat === 0) return 'kick'
  if (groups.length > 1) return groups.includes(beat) ? 'snare' : null
  if (beats === 4) return beat === 2 ? 'kick' : 'snare'
  return 'snare'
}

export function barClicks({
  meter,
  levels,
  subdivision,
  secondsPerBeat,
  grouping,
  drums = false,
}: {
  meter: Meter
  levels: readonly BeatLevel[] | null
  subdivision: Subdivision
  secondsPerBeat: number
  grouping?: readonly number[]
  drums?: boolean
}): BarClick[] {
  const { beats, unit, groups } = meterBeats(meter, grouping)
  const shown = beatLevels(meter, levels, grouping)
  const heard = drums && subdivision === 'none' ? '8ths' : subdivision
  return beats.flatMap((size, beat) => {
    const level = shown[beat] ?? 'normal'
    if (level === 'silent') return []
    return partsOf(size, unit, heard).map((part, i): BarClick => {
      const at = (beat + part) * secondsPerBeat
      const struck = drums && i === 0 ? groove(beats.length, groups, beat) : null
      const voices: DrumVoice[] = drums ? [...(struck ? [struck] : []), 'hat'] : []
      return { at, beat, level: i === 0 ? level : 'sub', voices }
    })
  })
}

export const LEVEL_GAIN: Readonly<Record<BarClick['level'], number>> = {
  downbeat: 1,
  accent: 0.85,
  normal: 0.6,
  sub: 0.35,
}

export interface SpeedTrainer {
  readonly from: number
  readonly to: number
  readonly step: number
  readonly every: number
}

export function speedAt(bar: number, { from, to, step, every }: SpeedTrainer): number {
  const steps = Math.floor(bar / Math.max(1, every))
  const moved = from + Math.sign(to - from) * Math.abs(step) * steps
  return to >= from ? Math.min(to, moved) : Math.max(to, moved)
}
