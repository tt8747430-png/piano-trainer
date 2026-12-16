import { CircleAlert } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { InfoTip } from '@/shared/ui'
import { useMidiInput } from '../use-midi-input'

export function MidiAccessNotice() {
  const { t } = useTranslation('common')
  const { connection } = useMidiInput()
  const problem =
    connection.kind === 'unsupported'
      ? 'unsupported'
      : connection.kind === 'ready' &&
          (connection.status.state === 'denied' || connection.status.state === 'failed')
        ? connection.status.state
        : null
  if (problem === null) return null
  const said = t(`midi.${problem}`)
  return (
    <p
      role="status"
      className="flex items-start gap-2 rounded-control bg-muted px-3 py-2 text-pretty"
    >
      <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0 text-muted-foreground" />
      <span className="min-w-0">
        {said}
        <InfoTip name={said} className="ms-1.5 align-middle">
          {t(`midiSettings.${problem}Note`)}
        </InfoTip>
      </span>
    </p>
  )
}
