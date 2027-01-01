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
  type MidiCommand,
  type MidiCommands,
} from '@/entities/settings'
import {
  MidiSettings,
  TypingSwitch,
  useMidiInput,
  useMidiLearn,
  setMidi,
} from '@/features/playback'
import { ShortcutsButton } from '@/features/shortcuts-help'
import { hasFinePointer } from '@/shared/lib'
import { Group, Choice, Row, Stepper } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { PedalRow } from './PedalRow'
import { TimingOffset } from './TimingOffset'

const withPedal = (
  commands: MidiCommands,
  command: MidiCommand,
  controller: number,
): MidiCommands => {
  const free = (other: MidiCommand) => (commands[other] === controller ? null : commands[other])
  return {
    play: free('play'),
    next: free('next'),
    previous: free('previous'),
    loop: free('loop'),
    hearBar: free('hearBar'),
    undo: free('undo'),
    [command]: controller,
  }
}

export function MidiSettingsPage() {
  const { t } = useTranslation(['common', 'settings'])
  const store = useSettingsStoreApi()
  const suspend = useSettings((state) => selectMidi(state).suspend)
  const filterControllers = useSettings((state) => selectMidi(state).filterControllers)
  const softest = useSettings((state) => selectMidi(state).softest)
  const chordWindow = useSettings((state) => selectMidi(state).chordWindow)
  const commands = useSettings((state) => selectMidi(state).commands)
  const { learning, setLearning } = useMidiLearn((command, controller) =>
    setMidi(store, {
      commands: withPedal(selectMidi(store.getState()).commands, command, controller),
    }),
  )
  const { connection, on, turn } = useMidiInput()
  const listen = (command: MidiCommand) => {
    if (!on) turn(true)
    setLearning(command)
  }
  return (
    <SettingsScreen title={t('settings:pages.keyboards')}>
      <MidiSettings titled>
        <Row
          as="link"
          title={t('midiSettings.bluetooth.connect')}
          render={<Link to="/settings/connect-piano/bluetooth" />}
        />
      </MidiSettings>
      <Group title={t('midiSettings.input.label')}>
        <Choice
          field
          setting="midi.chordWindow"
          label={t('midiSettings.chordWindow.label')}
          info={t('midiSettings.chordWindow.info')}
          value={chordWindow}
          options={CHORD_WINDOWS.map((each) => ({
            value: each,
            label: t(`midiSettings.chordWindow.${each}`),
          }))}
          onChange={(next) => setMidi(store, { chordWindow: next })}
        />
        <TimingOffset />
        <Row
          as="static"
          title={t('midiSettings.input.softest')}
          info={t('midiSettings.input.softestDetail')}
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
        <Row
          as="switch"
          setting="midi.suspend"
          title={t('midiSettings.input.suspend')}
          note={t('midiSettings.input.suspendDetail')}
          checked={suspend}
          onCheckedChange={(next) => setMidi(store, { suspend: next })}
        />
      </Group>
      <Group setting="midi.commands" title={t('midiSettings.commands.label')}>
        {MIDI_COMMANDS.map((command) => (
          <PedalRow
            key={command}
            command={command}
            controller={commands[command]}
            listening={learning === command}
            whyOff={
              connection.kind === 'unsupported'
                ? t('midiSettings.problem.unsupported.title')
                : undefined
            }
            onListen={() => listen(command)}
            onCancel={() => setLearning(null)}
            onClear={() => setMidi(store, { commands: { ...commands, [command]: null } })}
          />
        ))}
        <Row
          as="switch"
          setting="midi.filterControllers"
          title={t('midiSettings.input.controllers')}
          note={t('midiSettings.input.controllersDetail')}
          checked={!filterControllers}
          onCheckedChange={(next) => setMidi(store, { filterControllers: !next })}
        />
      </Group>
      {hasFinePointer() ? (
        <Group setting="keyboard.computerKeys" title={t('settings:pages.computerKeys')}>
          <TypingSwitch />
          <ShortcutsButton />
        </Group>
      ) : null}
    </SettingsScreen>
  )
}
