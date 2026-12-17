import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setMidi } from '../set-midi'
import { cn } from '@/shared/lib'
import { Picker, Group, Row } from '@/shared/ui'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

type Heard = 'any' | 'none' | `device:${string}`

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
  const heard: Heard = !on
    ? 'none'
    : chosen !== null && keyboards.some((device) => device.name === chosen)
      ? deviceOf(chosen)
      : keyboards.length === 1 && keyboards[0]
        ? deviceOf(keyboards[0].name)
        : 'any'
  const choose = (next: Heard) => {
    if (next === 'none') return turn(false)
    setMidi(store, { device: next === 'any' ? null : next.slice('device:'.length) })
    if (!on) turn(true)
  }
  const label = t('keyboard')
  const page = surface === 'sheet'
  return (
    <Group label={t('midi.label')} surface={page ? 'card' : 'band'}>
      <Row
        as="static"
        title={label}
        control={
          <>
            <Picker<Heard>
              look="quiet"
              className={page ? 'text-base' : undefined}
              align="end"
              label={label}
              value={heard}
              disabled={unsupported}
              options={[
                ...(keyboards.length === 1
                  ? []
                  : [{ value: 'any' as const, label: t('midiSettings.devices.any') }]),
                ...keyboards.map((device) => ({
                  value: deviceOf(device.name),
                  label: device.name,
                })),
                { value: 'none' as const, label: t('midi.none') },
              ]}
              onChange={choose}
            />
          </>
        }
      />
      {sound && on && keyboards.length > 0 ? (
        <Row
          as="switch"
          title={t('midi.soundFromApp')}
          checked={soundOn}
          onCheckedChange={(next) => setMidi(store, { sound: next })}
        />
      ) : null}
      {on && keyboards.length > 0 ? withKeyboard : null}
      {keyboards.length > 0 ? null : (
        <p
          className={cn(
            'pt-2.5 pb-3 text-pretty text-muted-foreground',
            page ? 'px-4 text-base/[1.4]' : 'px-3 text-subhead/[1.4]',
          )}
        >
          {unsupported ? t('midi.unsupported') : t('midi.connectHow')}
        </p>
      )}
      {!on || keyboards.length === 0 ? withoutKeyboard : null}
      {children}
    </Group>
  )
}
