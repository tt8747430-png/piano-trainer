import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import {
  CHORD_WINDOWS,
  MIDI_COMMANDS,
  selectMidi,
  SOFTEST_MAX,
  SOFTEST_STEP,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { MidiAccessNotice, MidiDeviceList, useMidiLearn } from '@/features/connect-midi'
import { setMidi } from '@/features/set-preference'
import {
  GroupRow,
  GroupSegmented,
  RowButton,
  RowLink,
  SettingsGroup,
  Stepper,
  SwitchRow,
} from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function MidiSettingsPage() {
  const { t } = useTranslation(['common', 'settings'])
  const store = useSettingsStoreApi()
  const sound = useSettings((state) => selectMidi(state).sound)
  const suspend = useSettings((state) => selectMidi(state).suspend)
  const filterControllers = useSettings((state) => selectMidi(state).filterControllers)
  const softest = useSettings((state) => selectMidi(state).softest)
  const chordWindow = useSettings((state) => selectMidi(state).chordWindow)
  const commands = useSettings((state) => selectMidi(state).commands)
  const { learning, setLearning } = useMidiLearn((command, controller) =>
    setMidi(store, {
      commands: { ...selectMidi(store.getState()).commands, [command]: controller },
    }),
  )
  return (
    <SettingsScreen title={t('settings:pages.connectPiano')}>
      <MidiAccessNotice />
      <SettingsGroup title={t('keyboard')} info={t('midiSettings.devices.info')} flush>
        <MidiDeviceList />
      </SettingsGroup>
      <SettingsGroup title={t('midiSettings.input.label')} flush>
        <SwitchRow
          setting="midi.suspend"
          label={t('midiSettings.input.suspend')}
          checked={suspend}
          onCheckedChange={(next) => setMidi(store, { suspend: next })}
        />
        <SwitchRow
          setting="midi.filterControllers"
          label={t('midiSettings.input.controllers')}
          checked={filterControllers}
          onCheckedChange={(next) => setMidi(store, { filterControllers: next })}
        />
        <GroupRow label={t('midiSettings.input.softest')} setting="midi.softest">
          <Stepper
            label={t('midiSettings.input.softest')}
            value={softest}
            min={0}
            max={SOFTEST_MAX}
            step={SOFTEST_STEP}
            format={(velocity) => (velocity === 0 ? t('midiSettings.input.off') : String(velocity))}
            onChange={(next) => setMidi(store, { softest: next })}
            decrease={t('midiSettings.input.softer')}
            increase={t('midiSettings.input.louder')}
          />
        </GroupRow>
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
      <SettingsGroup title={t('midiSettings.commands.label')} flush>
        {MIDI_COMMANDS.map((command) => {
          const controller = commands[command]
          return (
            <RowButton
              key={command}
              title={t(`midiSettings.commands.${command}`)}
              value={
                learning === command
                  ? t('midiSettings.commands.listening')
                  : controller === null
                    ? t('midiSettings.commands.none')
                    : t('midiSettings.commands.controller', { controller })
              }
              onClick={() => {
                if (learning === command) setLearning(null)
                else if (controller !== null)
                  setMidi(store, { commands: { ...commands, [command]: null } })
                else setLearning(command)
              }}
            />
          )
        })}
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
