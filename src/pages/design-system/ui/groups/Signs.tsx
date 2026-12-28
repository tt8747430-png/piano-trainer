import { note } from '@piano/music'
import { AppLogo, FilterIcon, KeysIcon, OpensPageChevron } from '@piano/ui'
import {
  BreathMarkIcon,
  MusicSign,
  ScaleIcon,
  SelectionBarIcon,
  SoloIcon,
  ViewIcon,
} from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import { Show, Specimen } from '../Specimen'

export function Signs() {
  const { t } = useTranslation('design')
  return (
    <>
      <Specimen name="MusicSign">
        <Show>
          <MusicSign sign="gClef" em={40} />
        </Show>
        <Show title={t('shows.severalSigns')}>
          <MusicSign
            em={40}
            sign={['graceNoteAcciaccaturaStemUp', 'graceNoteAcciaccaturaStemUp']}
          />
        </Show>
        <Show title={t('words.time')}>
          <MusicSign em={40} sign={{ time: { count: 6, unit: 8 } }} label={t('words.time')} />
        </Show>
        <Show title={t('shows.beatNote')}>
          <MusicSign em={40} sign={{ note: '4' }} />
          <MusicSign em={40} sign={{ note: '4.' }} />
          <MusicSign em={40} sign={{ note: '8' }} />
        </Show>
        <Show title={t('shows.tuplet')}>
          <MusicSign sign={{ tuplet: 3 }} />
          <MusicSign sign={{ tuplet: 5, of: 4 }} />
        </Show>
        <Show title={t('shows.octaveLine')}>
          <div className="w-14">
            <MusicSign sign={{ octave: '8va' }} />
          </div>
        </Show>
        <Show title={t('words.keys')}>
          <MusicSign sign={{ key: { tonic: note('D'), minor: false } }} />
        </Show>
        <Show title={t('words.clef')}>
          <MusicSign sign={{ clef: 'treble' }} label={t('words.treble')} />
          <MusicSign sign={{ clef: 'bass' }} label={t('words.bass')} />
        </Show>
      </Specimen>
      <Specimen name="Icons">
        <Show title={t('shows.musicIcons')}>
          <KeysIcon aria-hidden className="size-6" />
          <ScaleIcon aria-hidden className="size-6" />
          <BreathMarkIcon aria-hidden className="size-6" />
          <SoloIcon aria-hidden className="size-6" />
          <ViewIcon aria-hidden className="size-6" />
        </Show>
        <Show title={t('shows.toolIcons')}>
          <FilterIcon aria-hidden className="size-6" />
          <SelectionBarIcon aria-hidden className="size-6" />
          <OpensPageChevron />
        </Show>
        <Show title={t('shows.logo')}>
          <AppLogo />
        </Show>
      </Specimen>
    </>
  )
}
