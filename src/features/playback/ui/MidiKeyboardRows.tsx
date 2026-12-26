import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setMidi } from '../set-midi'
import { cn } from '@/shared/lib'
import { Choice, Group, Row } from '@/shared/ui'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

type Heard = 'any' | `device:${string}`

const deviceOf = (name: string): Heard => `device:${name}`

export function MidiKeyboardRows({
  surface = 'sheet',
  sound = false,
  withKeyboard,
  withoutKeyboard,
  children,
}: {
  surface?: 'sheet' | 'band'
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
  const unsupported = connection.kind === 'unsupported'
  const found = keyboards.some((device) => device.name === chosen)
  const [only] = keyboards
  const connected = on && only !== undefined
  const page = surface === 'sheet'
  return (
    <Group label={t('midi.label')} surface={page ? 'card' : 'band'}>
      <Row
        as="switch"
        title={t('midi.listen')}
        checked={on}
        disabled={unsupported}
        onCheckedChange={turn}
      />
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
      {on && chosen !== null && !found ? (
        <Row as="static" title={chosen} value={t('midiSettings.devices.away')} />
      ) : null}
      {sound && (connected || page) ? (
        <Row
          as="switch"
          setting="midi.sound"
          title={t('midi.soundFromApp')}
          description={t('midi.soundDetail')}
          checked={soundOn}
          onCheckedChange={(next) => setMidi(store, { sound: next })}
        />
      ) : null}
      {connected ? withKeyboard : null}
      {unsupported || (on && only === undefined) ? (
        <p
          className={cn(
            'pt-2.5 pb-3 text-pretty text-muted-foreground',
            page ? 'px-4 text-base/[1.4]' : 'px-3 text-subhead/[1.4]',
          )}
        >
          {unsupported ? t('midi.unsupported') : t('midi.connectHow')}
        </p>
      ) : null}
      {connected ? null : withoutKeyboard}
      {children}
    </Group>
  )
}
