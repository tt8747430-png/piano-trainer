import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { CHORD_WINDOWS, selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { MidiAccessNotice, MidiDeviceList } from '@/features/connect-midi'
import { setMidi } from '@/features/set-preference'
import { GroupSegmented, RowLink, SettingsGroup, SwitchRow } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function MidiSettingsPage() {
  const { t } = useTranslation(['common', 'settings'])
  const store = useSettingsStoreApi()
  const sound = useSettings((state) => selectMidi(state).sound)
  const chordWindow = useSettings((state) => selectMidi(state).chordWindow)
  return (
    <SettingsScreen title={t('settings:pages.connectPiano')}>
      <MidiAccessNotice />
      <SettingsGroup title={t('keyboard')} info={t('midiSettings.devices.info')} flush>
        <MidiDeviceList />
      </SettingsGroup>
      <SettingsGroup title={t('midiSettings.sound')} flush>
        <SwitchRow
          setting="midi.sound"
          label={t('midi.soundFromApp')}
          checked={sound}
          onCheckedChange={(next) => setMidi(store, { sound: next })}
        />
      </SettingsGroup>
      <SettingsGroup title={t('midiSettings.chords')} flush>
        <GroupSegmented
          setting="midi.chordWindow"
          label={t('midiSettings.chordWindow.label')}
          value={chordWindow}
          options={CHORD_WINDOWS.map((each) => ({
            value: each,
            label: t(`midiSettings.chordWindow.${each}`),
          }))}
          onChange={(next) => setMidi(store, { chordWindow: next })}
        />
      </SettingsGroup>
      <SettingsGroup title={t('midiSettings.bluetooth.label')} flush>
        <RowLink
          title={t('midiSettings.bluetooth.connect')}
          render={<Link to="/settings/connect-piano/bluetooth" />}
        />
      </SettingsGroup>
    </SettingsScreen>
  )
}
