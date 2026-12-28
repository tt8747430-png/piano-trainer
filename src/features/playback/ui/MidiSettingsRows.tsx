import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setMidi } from '../set-midi'
import { Choice, Group, Row } from '@piano/ui'
import type { MidiConnection } from '../use-midi-connection'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

type Heard = 'any' | `device:${string}`

const deviceOf = (name: string): Heard => `device:${name}`

function problemOf(connection: MidiConnection): 'unsupported' | 'denied' | 'failed' | null {
  if (connection.kind === 'unsupported') return 'unsupported'
  if (connection.kind !== 'ready') return null
  const { state } = connection.status
  return state === 'denied' || state === 'failed' ? state : null
}

export function MidiSettingsRows({
  surface = 'sheet',
  titled = false,
  sound = false,
  withKeyboard,
  withoutKeyboard,
  children,
}: {
  surface?: 'sheet' | 'band'
  titled?: boolean
  sound?: boolean
  withKeyboard?: ReactNode
  withoutKeyboard?: ReactNode
  children?: ReactNode
}) {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const { device: chosen, sound: soundOn } = useSettings(selectMidi)
  const { connection, on, turn } = useMidiInput()
  const keyboards = useMidiDevices().filter((device) => device.input)
  const problem = problemOf(connection)
  const found = keyboards.some((device) => device.name === chosen)
  const [only] = keyboards
  const connected = on && only !== undefined
  const away = on && chosen !== null && !found ? chosen : null
  const page = surface === 'sheet'
  const name = t('midi.label')
  return (
    <Group {...(titled ? { title: name } : { label: name })} surface={page ? 'card' : 'band'}>
      <Row
        as="switch"
        title={t('midi.listen')}
        checked={on}
        disabled={problem === 'unsupported'}
        onCheckedChange={turn}
      />
      {problem ? (
        <Row
          as="static"
          title={t(`midiSettings.problem.${problem}.title`)}
          note={t(`midiSettings.problem.${problem}.note`)}
        />
      ) : null}
      {connected && keyboards.length === 1 ? (
        <Row as="static" title={only.name} value={t('midiSettings.devices.connected')} />
      ) : null}
      {connected && keyboards.length > 1 ? (
        <Choice<Heard>
          look="rows"
          label={t('keyboard')}
          value={chosen !== null && found ? deviceOf(chosen) : 'any'}
          options={[
            { value: 'any', label: t('midiSettings.devices.any') },
            ...keyboards.map((device) => ({ value: deviceOf(device.name), label: device.name })),
          ]}
          onChange={(next) =>
            setMidi(store, { device: next === 'any' ? null : next.slice('device:'.length) })
          }
        />
      ) : null}
      {away !== null || (on && !connected) ? (
        <Row
          as="static"
          title={away ?? t('midiSettings.devices.none')}
          value={away === null ? undefined : t('midiSettings.devices.away')}
          note={connected ? undefined : t('midi.connectHow')}
        />
      ) : null}
      {children}
      {sound && (connected || page) ? (
        <Row
          as="switch"
          setting="midi.sound"
          title={t('midi.soundFromApp')}
          note={t('midi.soundDetail')}
          checked={soundOn}
          onCheckedChange={(next) => setMidi(store, { sound: next })}
        />
      ) : null}
      {connected ? withKeyboard : withoutKeyboard}
    </Group>
  )
}
