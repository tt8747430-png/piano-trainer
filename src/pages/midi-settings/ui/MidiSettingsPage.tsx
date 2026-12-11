import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { MidiAccessNotice, MidiDeviceList } from '@/features/connect-midi'
import { setMidi } from '@/features/set-preference'
import { RowLink, SettingsGroup, SwitchRow } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function MidiSettingsPage() {
  const { t } = useTranslation(['common', 'settings'])
  const store = useSettingsStoreApi()
  const sound = useSettings((state) => selectMidi(state).sound)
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
      <SettingsGroup title={t('midiSettings.bluetooth.label')} flush>
        <RowLink
          title={t('midiSettings.bluetooth.connect')}
          render={<Link to="/settings/connect-piano/bluetooth" />}
        />
      </SettingsGroup>
    </SettingsScreen>
  )
}
