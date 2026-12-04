import { Unplug, Usb } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setMidi } from '@/features/set-preference'
import type { MidiDevice } from '@/shared/api/midi'
import { cn } from '@/shared/lib'
import { Listbox, KeysIcon } from '@/shared/ui'
import { useMidiDevices } from '../use-midi-devices'
import { useMidiInput } from '../use-midi-input'

function DeviceFace({
  icon: Icon,
  name,
  detail,
  away = false,
}: {
  icon: typeof KeysIcon
  name: string
  detail?: string | undefined
  away?: boolean
}) {
  return (
    <span className={cn('flex min-w-0 flex-1 items-center gap-3', away && 'text-muted-foreground')}>
      <span
        aria-hidden
        className="grid size-9 shrink-0 place-items-center rounded-control bg-muted text-muted-foreground"
      >
        <Icon className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="truncate font-semibold">{name}</span>
        {detail ? <span className="truncate text-sm text-muted-foreground">{detail}</span> : null}
      </span>
    </span>
  )
}

export function MidiDeviceList() {
  const { t } = useTranslation('common')
  const store = useSettingsStoreApi()
  const chosen = useSettings((state) => selectMidi(state).device)
  const devices = useMidiDevices()
  const { connection, on } = useMidiInput()
  const keyboards = devices.filter((device) => device.input)
  const away = chosen !== null && !keyboards.some((device) => device.name === chosen)
  if (keyboards.length === 0 && !away)
    return (
      <p className="flex min-h-14 items-center gap-3 px-3.5 text-muted-foreground">
        <Unplug aria-hidden className="size-5 shrink-0" />
        <span className="min-w-0 text-pretty">
          {on || connection.kind === 'unsupported'
            ? t('midiSettings.devices.none')
            : t('midiSettings.devices.inputOff')}
        </span>
      </p>
    )
  const has = (device: MidiDevice) =>
    [
      device.manufacturer,
      device.input ? t('midiSettings.devices.keys') : '',
      device.output ? t('midiSettings.devices.speaker') : '',
    ]
      .filter(Boolean)
      .join(' · ')
  return (
    <Listbox
      label={t('midiSettings.devices.label')}
      optionClassName="min-h-16 rounded-control px-2 pr-3"
      groups={[
        {
          options: [
            {
              key: '',
              selected: chosen === null,
              content: <DeviceFace icon={Usb} name={t('midiSettings.devices.any')} />,
              onChoose: () => setMidi(store, { device: null }),
            },
            ...keyboards.map((device) => ({
              key: device.name,
              selected: device.name === chosen,
              content: <DeviceFace icon={KeysIcon} name={device.name} detail={has(device)} />,
              onChoose: () => setMidi(store, { device: device.name }),
            })),
            ...(away && chosen !== null
              ? [
                  {
                    key: chosen,
                    selected: true,
                    content: (
                      <DeviceFace
                        icon={KeysIcon}
                        name={chosen}
                        detail={t('midiSettings.devices.away')}
                        away
                      />
                    ),
                    onChoose: () => {},
                  },
                ]
              : []),
          ],
        },
      ]}
    />
  )
}
