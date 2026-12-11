import { selectPlayback, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setPlayback } from '@/features/set-preference'
import { NEXT_METRONOME, type BandPlayback, type Metronome } from './band'

export function useMetronome(playback: BandPlayback) {
  const settings = useSettingsStoreApi()
  const { countdown } = useSettings(selectPlayback)
  const metronome: Metronome = playback.click ? 'on' : countdown === 'none' ? 'off' : 'countIn'
  const chooseMetronome = (next: Metronome) => {
    setPlayback(settings, { countdown: next === 'off' ? 'none' : 'audible' })
    playback.onClick(next === 'on')
  }
  return {
    metronome,
    setMetronome: chooseMetronome,
    cycleMetronome: () => chooseMetronome(NEXT_METRONOME[metronome]),
  }
}
