import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import { selectMidi, useSettings } from '@/entities/settings'
import { Button } from '@piano/ui/primitives/button'
import { Spinner } from '@piano/ui/primitives/spinner'
import { isMidiConnected, type MidiConnection } from '../use-midi-connection'
import { useMidiInput } from '../use-midi-input'

function statusLine(
  connection: MidiConnection,
  chosen: string | null,
  t: TFunction<'common'>,
): string | null {
  if (connection.kind === 'unsupported') return t('midi.unsupported')
  if (connection.kind !== 'ready') return null
  const { status } = connection
  switch (status.state) {
    case 'connected':
      return t('midi.connected', { devices: chosen === null ? status.devices : [chosen] })
    case 'away':
      return t('midi.away', { device: status.device })
    case 'denied':
      return t('midi.denied')
    case 'failed':
      return t('midi.failed')
    case 'no-device':
      return t('midi.noDevice')
    case 'off':
      return t('midi.off')
  }
}

export function ConnectMidiPiano() {
  const { t } = useTranslation('common')
  const { connection, turn } = useMidiInput()
  const device = useSettings((state) => selectMidi(state).device)
  const line = statusLine(connection, device, t)
  return (
    <div className="flex flex-col gap-3">
      <p aria-live="polite" className="text-muted-foreground empty:sr-only">
        {line}
      </p>
      {connection.kind === 'unsupported' || isMidiConnected(connection) ? null : (
        <Button
          variant="outline"
          onClick={() => turn(true)}
          disabled={connection.kind === 'connecting'}
          className="h-auto min-h-11 max-w-full self-start py-2 whitespace-normal"
        >
          {connection.kind === 'connecting' ? <Spinner data-icon="inline-start" /> : null}
          {connection.kind === 'connecting'
            ? t('midi.connecting')
            : connection.kind === 'ready'
              ? t('midi.retry')
              : t('midi.connect')}
        </Button>
      )}
    </div>
  )
}
