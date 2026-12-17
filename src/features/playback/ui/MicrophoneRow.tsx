import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { Row } from '@/shared/ui'
import type { MicrophoneInput } from '../use-microphone-notes'

export function MicrophoneRow({
  microphone,
  surface = 'sheet',
}: {
  microphone: MicrophoneInput
  surface?: 'sheet' | 'band'
}) {
  const { t } = useTranslation('common')
  const { listening, turn } = microphone
  const line =
    listening.kind === 'on'
      ? t('microphone.singleNotes')
      : listening.kind === 'refused'
        ? t(`microphone.${listening.problem}`)
        : null
  return (
    <>
      <Row
        as="switch"
        title={t('microphone.label')}
        checked={listening.kind === 'on'}
        onCheckedChange={turn}
      />
      {line === null ? null : (
        <p
          role="status"
          className={cn(
            'pb-3 text-pretty text-muted-foreground',
            surface === 'sheet' ? 'px-4 text-base/[1.4]' : 'px-3 text-subhead/[1.4]',
          )}
        >
          {line}
        </p>
      )}
    </>
  )
}
