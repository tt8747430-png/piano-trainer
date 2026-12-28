import { Plug } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { Sheet, SheetContent, SheetTrigger } from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { isMidiConnected, useMidiConnection } from '../use-midi-connection'
import { ConnectMidiPiano } from './ConnectMidiPiano'

export function MidiButton({ variant = 'bar' }: { variant?: 'bar' | 'tool' }) {
  const { t } = useTranslation('common')
  const { connection } = useMidiConnection()
  const [open, setOpen] = useState(false)
  if (connection.kind === 'unsupported') return null
  const connected = isMidiConnected(connection)
  const label = connected ? t('midi.labelConnected') : t('midi.label')
  return (
    <Sheet laptop="popover" width="w-72" align="end" open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant={variant}
            size="icon"
            aria-label={label}
            title={label}
            className="relative"
          >
            <Plug aria-hidden />
            <span
              aria-hidden
              className={cn(
                'absolute top-2 right-2 size-2 rounded-full',
                connected ? 'bg-success' : 'bg-border',
              )}
            />
          </Button>
        }
      />
      <SheetContent title={t('midi.label')}>
        <ConnectMidiPiano />
      </SheetContent>
    </Sheet>
  )
}
