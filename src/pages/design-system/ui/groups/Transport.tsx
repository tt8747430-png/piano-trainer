import {
  CountInBeat,
  MixerSlider,
  PlayGlyph,
  TempoStepper,
  PlayerBar,
  PlayerBarButton,
  PlayerTransport,
} from '@piano/ui/music'
import { Clock, Menu, SlidersHorizontal, Volume2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const STOPPED = { playing: false, metronome: false, loop: false }

export function Transport() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PlayerBar">
        <Show wide title={t('shows.laptop')}>
          <PlayerBar label={t('words.song')} form="laptop">
            <span className="flex-1 truncate font-semibold">{t('words.song')}</span>
            <PlayerBarButton label={t('words.tempo')} value="96" />
            <PlayerBarButton label={t('words.settings')} icon={SlidersHorizontal} on />
            <PlayerBarButton label={t('words.saved')} icon={Clock} text="14:32" />
          </PlayerBar>
        </Show>
        <Show wide title={t('shows.phone')}>
          <PlayerBar label={t('words.song')} form="phone">
            <PlayerBarButton label={t('words.settings')} icon={SlidersHorizontal} end />
            <PlayerBarButton label={t('words.actions')} icon={Menu} />
          </PlayerBar>
        </Show>
      </Specimen>
      <Specimen name="PlayerTransport">
        <Live start={{ ...STOPPED, options: false }} wide>
          {(now, set) => (
            <PlayerBar label={t('words.song')} form="laptop">
              <PlayerTransport
                playback={{
                  playing: now.playing,
                  playLabel: t('words.practise'),
                  loop: now.loop,
                  loopLabel: t('words.loop'),
                  onStart: () => set({ ...STOPPED, options: now.options }),
                  onPlay: () => set({ ...now, playing: !now.playing }),
                  onLoop: () => set({ ...now, loop: !now.loop }),
                }}
                metronome={{
                  on: now.metronome,
                  label: t('words.metronome'),
                  onToggle: () => set({ ...now, metronome: !now.metronome }),
                }}
                options={
                  <PlayerBarButton
                    icon={Volume2}
                    label={t('words.settings')}
                    on={now.options}
                    onClick={() => set({ ...now, options: !now.options })}
                  />
                }
              />
            </PlayerBar>
          )}
        </Live>
        <Live start={{ ...STOPPED, options: false }} wide>
          {(now, set) => (
            <PlayerBar label={t('words.song')} form="phone">
              <PlayerTransport
                playback={{
                  playing: now.playing,
                  playLabel: t('words.practise'),
                  loop: now.loop,
                  loopLabel: t('words.loop'),
                  onStart: () => set({ ...STOPPED, options: now.options }),
                  onPlay: () => set({ ...now, playing: !now.playing }),
                  onLoop: () => set({ ...now, loop: !now.loop }),
                }}
                options={
                  <PlayerBarButton
                    icon={Volume2}
                    label={t('words.settings')}
                    on={now.options}
                    onClick={() => set({ ...now, options: !now.options })}
                  />
                }
              />
            </PlayerBar>
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayGlyph">
        <Show>
          <PlayGlyph playing={false} className="size-8" />
        </Show>
      </Specimen>
      <Specimen name="TempoStepper">
        <Live start={96}>
          {(bpm, set) => <TempoStepper bpm={bpm} onStep={(step) => set(bpm + step)} />}
        </Live>
      </Specimen>
      <Specimen name="MixerSlider">
        <Live start={80} wide>
          {(value, set) => (
            <MixerSlider
              kind="volume"
              look="stacked"
              label={t('words.volume')}
              setting="volume"
              value={value}
              onChange={set}
            />
          )}
        </Live>
        <Live start={80} wide>
          {(value, set) => (
            <MixerSlider
              kind="volume"
              look="row"
              label={t('words.volume')}
              setting="volume"
              value={value}
              onChange={set}
            />
          )}
        </Live>
        <Live start={0} wide>
          {(value, set) => (
            <MixerSlider
              kind="pan"
              look="row"
              label={t('words.pan')}
              setting="pan"
              value={value}
              onChange={set}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="CountInBeat">
        <Show wide>
          <div className="h-60 translate-x-0">
            <CountInBeat count={3} />
          </div>
        </Show>
      </Specimen>
    </>
  )
}
