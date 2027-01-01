import { Button } from '@piano/ui'
import { Cable } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { isMidiConnected, useMidiConnection } from '../use-midi-connection'
import { MidiSettings } from './MidiSettings'

export function ConnectPiano() {
  const { t } = useTranslation('common')
  const { connection } = useMidiConnection()
  const [connecting, setConnecting] = useState(false)
  if (isMidiConnected(connection) || connection.kind === 'unsupported') return null
  if (connecting) return <MidiSettings />
  return (
    <Button tone="outline" className="self-start" icon={Cable} onClick={() => setConnecting(true)}>
      {t('playIn.connect')}
    </Button>
  )
}
