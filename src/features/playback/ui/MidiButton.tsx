import { Plug } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { Sheet, Button } from '@piano/ui'
import { isMidiConnected, useMidiConnection } from '../use-midi-connection'
import { ConnectMidiPiano } from './ConnectMidiPiano'

export function MidiButton() {
  const { t } = useTranslation('common')
  const { connection } = useMidiConnection()
  if (connection.kind === 'unsupported') return null
  const connected = isMidiConnected(connection)
  const label = connected ? t('midi.labelConnected') : t('midi.label')
  return (
    <Sheet
      laptop="popover"
      width="w-72"
      align="end"
      title={t('midi.label')}
      button={
        <Button
          label={label}
          className="relative"
          icon={
            <>
              <Plug />
              <span
                className={cn(
                  'absolute top-2 right-2 size-2 rounded-full',
                  connected ? 'bg-success' : 'bg-border',
                )}
              />
            </>
          }
        />
      }
    >
      <ConnectMidiPiano />
    </Sheet>
  )
}
