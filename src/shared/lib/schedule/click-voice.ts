import type { Meter } from '@/shared/lib/music'
import { LEVEL_GAIN, parseMeter, type BeatLevel } from './meter'
import type { MetronomeMeter, MetronomeSound } from './metronome'
import type { ClickSound } from './schedule'

export interface ClickVoicing {
  readonly sound: MetronomeSound
  readonly meter: MetronomeMeter
  readonly levels: readonly BeatLevel[] | null
}

export function clickLevel(
  beat: number,
  accent: boolean,
  meter: Meter,
  squares: Pick<ClickVoicing, 'meter' | 'levels'> | null,
): BeatLevel {
  const set = squares && parseMeter(squares.meter) === meter ? squares.levels : null
  const own = beat === 0 ? 'downbeat' : accent ? 'accent' : 'normal'
  return set?.[beat] ?? own
}

export function voicedClick(
  at: number,
  level: Exclude<BeatLevel, 'silent'>,
  sound: MetronomeSound,
): ClickSound[] {
  const accent = level === 'downbeat' || level === 'accent'
  const gain = LEVEL_GAIN[level]
  if (sound !== 'drum')
    return [{ kind: 'click', at, accent, gain, ...(sound === 'click' ? {} : { voice: sound }) }]
  return [
    { kind: 'click', at, accent, gain, voice: level === 'downbeat' ? 'kick' : 'snare' },
    { kind: 'click', at, accent: false, gain: LEVEL_GAIN.sub, voice: 'hat' },
  ]
}
