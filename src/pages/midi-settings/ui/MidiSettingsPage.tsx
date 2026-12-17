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
import { MidiAccessNotice, MidiDeviceList, useMidiLearn, setMidi } from '@/features/playback'
import { Group, Choice, Row, Stepper } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { TimingOffset } from './TimingOffset'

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
      <Group title={t('keyboard')} info={t('midiSettings.devices.info')}>
        <MidiDeviceList />
      </Group>
      <Group title={t('midiSettings.input.label')}>
        <Row
          as="switch"
          setting="midi.suspend"
          title={t('midiSettings.input.suspend')}
          checked={suspend}
          onCheckedChange={(next) => setMidi(store, { suspend: next })}
        />
        <Row
          as="switch"
          setting="midi.filterControllers"
          title={t('midiSettings.input.controllers')}
          checked={filterControllers}
          onCheckedChange={(next) => setMidi(store, { filterControllers: next })}
        />
        <Row
          as="static"
          title={t('midiSettings.input.softest')}
          setting="midi.softest"
          control={
            <Stepper
              label={t('midiSettings.input.softest')}
              value={softest}
              min={0}
              max={SOFTEST_MAX}
              step={SOFTEST_STEP}
              format={(velocity) =>
                velocity === 0 ? t('midiSettings.input.off') : String(velocity)
              }
              onChange={(next) => setMidi(store, { softest: next })}
              decrease={t('midiSettings.input.softer')}
              increase={t('midiSettings.input.louder')}
            />
          }
        />
        <TimingOffset />
      </Group>
      <Group title={t('midiSettings.sound')}>
        <Row
          as="switch"
          setting="midi.sound"
          title={t('midi.soundFromApp')}
          checked={sound}
          onCheckedChange={(next) => setMidi(store, { sound: next })}
        />
      </Group>
      <Group title={t('midiSettings.chords')}>
        <Choice
          field="under"
          setting="midi.chordWindow"
          label={t('midiSettings.chordWindow.label')}
          value={chordWindow}
          options={CHORD_WINDOWS.map((each) => ({
            value: each,
            label: t(`midiSettings.chordWindow.${each}`),
          }))}
          onChange={(next) => setMidi(store, { chordWindow: next })}
        />
      </Group>
      <Group title={t('midiSettings.commands.label')}>
        {MIDI_COMMANDS.map((command) => {
          const controller = commands[command]
          return (
            <Row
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
      </Group>
      <Group title={t('midiSettings.bluetooth.label')}>
        <Row
          as="link"
          title={t('midiSettings.bluetooth.connect')}
          render={<Link to="/settings/connect-piano/bluetooth" />}
        />
      </Group>
    </SettingsScreen>
  )
}
