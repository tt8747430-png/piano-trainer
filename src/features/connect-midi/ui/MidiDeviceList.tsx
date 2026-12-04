import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings } from '@/entities/settings'
import type { MidiDevice } from '@/shared/api/midi'
import { KeysIcon } from '@/shared/ui'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

function Heard({ device }: { device: MidiDevice }) {
  const { t } = useTranslation('common')
  const has = [
    t('midiSettings.devices.keys'),
    device.output ? t('midiSettings.devices.speaker') : '',
  ]
    .filter(Boolean)
    .join(' · ')
  return (
    <li className="flex min-h-15 items-center gap-3 px-4 py-2">
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-paint-grass text-on-paint-grass"
      >
        <KeysIcon className="size-5" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="truncate font-semibold">{device.name}</span>
        <span className="flex items-center gap-2 text-sm text-muted-foreground">
          <span aria-hidden className="size-2 shrink-0 rounded-pill bg-on-paint-grass" />
          {has}
        </span>
      </span>
    </li>
  )
}

function Quiet({ name, state }: { name: string; state?: string }) {
  return (
    <li className="flex min-h-13 items-center gap-3 px-4 py-1.5 text-muted-foreground">
      <span className="min-w-0 flex-1 truncate text-pretty">{name}</span>
      {state ? <span className="shrink-0 text-[0.9375rem]">{state}</span> : null}
    </li>
  )
}

export function MidiDeviceList() {
  const { t } = useTranslation('common')
  const chosen = useSettings((state) => selectMidi(state).device)
  const { on } = useMidiInput()
  const keyboards = useMidiDevices().filter((device) => device.input)
  const away = chosen !== null && !keyboards.some((device) => device.name === chosen)
  return (
    <ul aria-label={t('midiSettings.devices.label')} className="flex flex-col rows-hairline">
      {keyboards.map((device) => (
        <Heard key={device.name} device={device} />
      ))}
      {away ? <Quiet name={chosen} state={t('midiSettings.devices.away')} /> : null}
      {keyboards.length === 0 && !away ? (
        <Quiet name={on ? t('midiSettings.devices.none') : t('midiSettings.devices.inputOff')} />
      ) : null}
    </ul>
  )
}
