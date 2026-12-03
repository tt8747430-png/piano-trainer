import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setMidi } from '@/features/set-preference'
import { cn } from '@/shared/lib'
import { Dropdown, GroupRow, GroupRows, GroupSwitch } from '@/shared/ui'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

/** The Keyboard's values: every keyboard heard, one by its name, or none (MIDI input off). */
type Heard = 'any' | 'none' | `device:${string}`

const deviceOf = (name: string): Heard => `device:${name}`

/**
 * The MIDI keyboard popover's rows, as the board's (PlayerDesk's MIDI keyboard; Flat's MIDI Settings
 * in its band, FLAT_PLAYER_AND_PIANO §2.5): Keyboard, the one heard as a pop-up of the keyboards
 * connected and None; with a keyboard, Sound from the app (`sound`: a digital piano sounds itself);
 * with none, how to connect one. `children` after them (the Chord player's Follow). One
 * implementation for the Player and the Chord player; `surface` is where the rows stand.
 */
export function MidiKeyboardRows({
  surface = 'sheet',
  sound = false,
  children,
}: {
  surface?: 'sheet' | 'band'
  sound?: boolean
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
  return (
    <GroupRows surface={surface} label={t('midi.label')}>
      <GroupRow label={label}>
        <Dropdown<Heard>
          quiet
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
      {keyboards.length > 0 ? null : (
        <p
          className={cn(
            'pt-2.5 pb-3 text-pretty text-muted-foreground',
            surface === 'band' ? 'px-3 text-[0.9375rem]/[1.4]' : 'px-4 text-base/[1.4]',
          )}
        >
          {unsupported ? t('midi.unsupported') : t('midi.connectHow')}
        </p>
      )}
      {children}
    </GroupRows>
  )
}
