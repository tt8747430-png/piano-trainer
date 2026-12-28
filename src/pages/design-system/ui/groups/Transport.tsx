import { Button } from '@piano/ui'
import {
  CountInBeat,
  MixerSlider,
  TempoStepper,
  PlayerBar,
  PlayerTitle,
  PlayerTransport,
} from '@piano/ui/music'
import { Clock, Copy, Menu, Pencil, SlidersHorizontal, Volume2 } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const TEMPO = '96'
const TIME = '14:32'
const STOPPED = { playing: false, metronome: false, loop: false }

export function Transport() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="PlayerBar">
        <Show wide title={t('shows.laptop')}>
          <PlayerBar label={t('words.song')} form="laptop">
            <span className="flex-1 truncate font-semibold">{t('words.song')}</span>
            <Button label={t('words.tempo')}>{TEMPO}</Button>
            <Button label={t('words.settings')} icon={SlidersHorizontal} pressed />
            <Button label={t('words.saved')} icon={Clock}>
              {TIME}
            </Button>
          </PlayerBar>
        </Show>
        <Show wide title={t('shows.phone')}>
          <PlayerBar label={t('words.song')} form="phone">
            <Button label={t('words.settings')} icon={SlidersHorizontal} className="ms-auto" />
            <Button label={t('words.actions')} icon={Menu} />
          </PlayerBar>
        </Show>
      </Specimen>
      <Specimen name="PlayerTitle">
        <Show wide>
          <PlayerBar label={t('words.song')} form="laptop">
            <PlayerTitle
              title={t('words.song')}
              detail={t('words.saved')}
              menuLabel={t('words.actions')}
              actions={[
                { key: 'edit', label: t('words.edit'), icon: Pencil, onSelect: () => undefined },
                { key: 'copy', label: t('words.duplicate'), icon: Copy, onSelect: () => undefined },
              ]}
            />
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
                  <Button
                    icon={Volume2}
                    label={t('words.settings')}
                    pressed={now.options}
                    onClick={() => set({ ...now, options: !now.options })}
                  />
                }
              />
            </PlayerBar>
          )}
        </Live>
        <Live start={{ ...STOPPED, options: false }} wide title={t('shows.phone')}>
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
                  <Button
                    icon={Volume2}
                    label={t('words.settings')}
                    pressed={now.options}
                    onClick={() => set({ ...now, options: !now.options })}
                  />
                }
              />
            </PlayerBar>
          )}
        </Live>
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
        <Live start={80} wide title={t('shows.oneRow')}>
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
        <Live start={0} wide title={t('shows.panorama')}>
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
