import { useTranslation } from 'react-i18next'
import type { NetResult } from '@/shared/api/network'
import { useOnline } from '@/shared/lib'
import { Button, say } from '@piano/ui'
import { useAuthSubmit } from '../model/use-auth-submit'
import { OfflineLine, ProblemLine } from './AccountScreen'

type Send = () => Promise<NetResult<void>>

export function LetterSent({
  words,
  send,
  onOtherAddress,
}: {
  words: string
  send: Send
  onOtherAddress: () => void
}) {
  const { t } = useTranslation('account')
  const online = useOnline()
  return (
    <>
      <p role="status" className="card p-4">
        {words}
      </p>
      <OfflineLine online={online} />
      <div className="flex flex-col gap-3">
        <SendAgain send={send} />
        <Button size="large" tone="outline" onClick={onOtherAddress}>
          {t('letter.otherAddress')}
        </Button>
      </div>
    </>
  )
}

export function SendAgain({
  send,
  onSent,
  tone = 'primary',
}: {
  send: Send
  onSent?: () => void
  tone?: 'primary' | 'outline'
}) {
  const { t } = useTranslation('account')
  const online = useOnline()
  const { busy, problem, submit } = useAuthSubmit({
    send,
    done: () => {
      say(t('letter.sentAgain'))
      onSent?.()
    },
  })
  return (
    <>
      <ProblemLine problem={problem} />
      <Button
        size="large"
        tone={tone}
        disabled={!online}
        waiting={busy}
        onClick={() => void submit()}
      >
        {t('letter.again')}
      </Button>
    </>
  )
}
