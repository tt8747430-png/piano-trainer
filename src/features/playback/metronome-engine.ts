import type { MetronomeSettings } from '@/entities/settings'
import { beatsOf, type MetronomeVoice } from '@/shared/lib/schedule'

export function clickVoice(metronome: MetronomeSettings, meter: string): MetronomeVoice {
  const levels =
    metronome.levels && metronome.levels.length === beatsOf(meter) ? metronome.levels : null
  return { sound: metronome.sound, meter, levels, subdivision: metronome.subdivision }
}
