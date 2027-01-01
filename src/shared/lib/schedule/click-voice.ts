import type { Meter, Tick } from '@piano/music'
import { LEVEL_GAIN, parseMeter, type BeatLevel } from './meter'
import type { MetronomeMeter, MetronomeSound } from './metronome'
import type { ClickSound } from './schedule'
import { barClicks, barGrid, type BarsInMeter } from './grid'

export interface ClickVoicing {
  readonly sound: MetronomeSound
  readonly meter: MetronomeMeter
  readonly levels: readonly BeatLevel[] | null
}

function clickLevel(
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

export const countClick = (at: number, accent: boolean, voicing?: ClickVoicing): ClickSound[] =>
  voicing
    ? voicedClick(at, accent ? 'downbeat' : 'normal', voicing.sound)
    : [{ kind: 'click', at, accent }]

interface SongClick {
  readonly tick: Tick
  readonly soundsAt: (at: number) => ClickSound[]
}

export const songClicks = (music: BarsInMeter, voicing?: ClickVoicing): SongClick[] =>
  music.bars.flatMap((bar, index) => {
    const grid = barGrid(music, index)
    return barClicks(music, index).flatMap(({ tick, accent }): SongClick[] => {
      if (!voicing) return [{ tick, soundsAt: (at) => [{ kind: 'click', at, accent }] }]
      const beat = grid.beats.findIndex((each) => grid.start + each.tick === tick)
      const level = clickLevel(beat, accent, bar.meter ?? music.meter, voicing)
      return level === 'silent'
        ? []
        : [{ tick, soundsAt: (at) => voicedClick(at, level, voicing.sound) }]
    })
  })
