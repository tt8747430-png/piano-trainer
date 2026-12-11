import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setMidi } from '@/features/set-preference'
import { cn } from '@/shared/lib'
import { Dropdown, GroupRow, GroupRows, GroupSwitch } from '@/shared/ui'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

type Heard = 'any' | 'none' | `device:${string}`

const deviceOf = (name: string): Heard => `device:${name}`

export function MidiKeyboardRows({
  surface = 'sheet',
  sound = false,
  withKeyboard,
  children,
}: {
  surface?: 'sheet' | 'band'
  sound?: boolean
  withKeyboard?: ReactNode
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
    <GroupRows surface={surface} label={t('midi.label')}>
      <GroupRow label={label} className={page ? 'py-0 pe-1.5' : undefined}>
        <Dropdown<Heard>
          quiet
          className={page ? 'text-base' : undefined}
          align="end"
          label={label}
          value={heard}
          disabled={unsupported}
          options={[
            ...(keyboards.length === 1
              ? []
              : [{ value: 'any' as const, label: t('midiSettings.devices.any') }]),
            ...keyboards.map((device) => ({ value: deviceOf(device.name), label: device.name })),
            { value: 'none' as const, label: t('midi.none') },
          ]}
          onChange={choose}
        />
      </GroupRow>
      {sound && on && keyboards.length > 0 ? (
        <GroupSwitch
          label={t('midi.soundFromApp')}
          checked={soundOn}
          onCheckedChange={(next) => setMidi(store, { sound: next })}
        />
      ) : null}
      {on && keyboards.length > 0 ? withKeyboard : null}
      {keyboards.length > 0 ? null : (
        <p
          className={cn(
            'pt-2.5 pb-3 text-pretty text-muted-foreground',
            page ? 'px-4 text-base/[1.4]' : 'px-3 text-[0.9375rem]/[1.4]',
          )}
        >
          {unsupported ? t('midi.unsupported') : t('midi.connectHow')}
        </p>
      )}
      {children}
    </GroupRows>
  )
}
