import {
  Band,
  BandButton,
  BandClose,
  BandOptions,
  BandPill,
  BandTransport,
  CountInBeat,
  PanSlider,
  PhoneBand,
  PhoneBandButton,
  PhoneTransport,
  PlayGlyph,
  TempoSteps,
  VolumeSlider,
  HistoryPill,
} from '@piano/ui/music'
import { SlidersHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Live, Show, Specimen } from '../Specimen'

const nothing = () => undefined
const STOPPED = { playing: false, metronome: false, loop: false }

export function Transport() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="Band">
        <Show wide>
          <Band label={t('words.song')}>
            <BandClose />
            <span className="flex-1 truncate font-semibold">{t('words.song')}</span>
            <BandPill label={t('words.tempo')} value="96" />
            <BandButton label={t('words.settings')}>
              <SlidersHorizontal aria-hidden className="size-5" />
            </BandButton>
          </Band>
        </Show>
      </Specimen>
      <Specimen name="BandTransport">
        <Live start={STOPPED} wide>
          {(now, set) => (
            <div className="flex justify-center bg-inverse p-3">
              <BandTransport
                playing={now.playing}
                playLabel={t('words.practise')}
                metronome={now.metronome}
                metronomeLabel={t('words.metronome')}
                loop={now.loop}
                loopLabel={t('words.loop')}
                options={<BandOptions />}
                onStart={() => set(STOPPED)}
                onPlay={() => set({ ...now, playing: !now.playing })}
                onMetronome={() => set({ ...now, metronome: !now.metronome })}
                onLoop={() => set({ ...now, loop: !now.loop })}
              />
            </div>
          )}
        </Live>
      </Specimen>
      <Specimen name="HistoryPill">
        <Show wide>
          <div className="flex justify-end bg-inverse p-3">
            <HistoryPill when="14:32" onOpen={nothing} />
          </div>
        </Show>
      </Specimen>
      <Specimen name="PhoneBand">
        <Show wide>
          <PhoneBand label={t('words.song')}>
            <span className="flex-1 truncate font-semibold">{t('words.song')}</span>
            <PhoneBandButton label={t('words.settings')} end>
              <SlidersHorizontal aria-hidden className="size-5" />
            </PhoneBandButton>
          </PhoneBand>
        </Show>
      </Specimen>
      <Specimen name="PhoneTransport">
        <Live start={{ ...STOPPED, options: false }} wide>
          {(now, set) => (
            <PhoneTransport
              playing={now.playing}
              playLabel={t('words.practise')}
              loop={now.loop}
              loopLabel={t('words.loop')}
              optionsOpen={now.options}
              onStart={() => set({ ...STOPPED, options: now.options })}
              onPlay={() => set({ ...now, playing: !now.playing })}
              onLoop={() => set({ ...now, loop: !now.loop })}
              onOptions={() => set({ ...now, options: !now.options })}
            />
          )}
        </Live>
      </Specimen>
      <Specimen name="PlayGlyph">
        <Show>
          <PlayGlyph playing={false} className="size-8" />
        </Show>
      </Specimen>
      <Specimen name="TempoSteps">
        <Live start={96}>
          {(bpm, set) => <TempoSteps bpm={bpm} onStep={(step) => set(bpm + step)} />}
        </Live>
      </Specimen>
      <Specimen name="VolumeSlider">
        <Live start={80} wide>
          {(value, set) => (
            <VolumeSlider label={t('words.volume')} setting="volume" value={value} onChange={set} />
          )}
        </Live>
      </Specimen>
      <Specimen name="PanSlider">
        <Live start={0} wide>
          {(value, set) => (
            <PanSlider label={t('words.pan')} setting="pan" value={value} onChange={set} />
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
