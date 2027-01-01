import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { PublicKind, ReportReason } from '@/shared/api/public-library'
import { useOnline } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { Dialog, Button, Choice, Field } from '@piano/ui'

const REASONS = [
  'not-theirs',
  'offensive',
  'spam',
  'broken',
] as const satisfies readonly ReportReason[]
const NOTE_MAX = 1000

export function ReportDialog({
  itemId,
  kind,
  open,
  onOpenChange,
}: {
  itemId: string
  kind: PublicKind
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation(['songs', 'common'])
  const library = usePublicLibrary()
  const { account } = useAccount()
  const online = useOnline()
  const [reason, setReason] = useState<ReportReason>('not-theirs')
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const [item, setItem] = useState(itemId)
  if (item !== itemId) {
    setItem(itemId)
    setReason('not-theirs')
    setNote('')
  }
  const send = async () => {
    setState('sending')
    const result = await library.report(itemId, reason, note.trim())
    setState(result.ok ? 'sent' : 'failed')
  }
  const problem = !online ? t('public.offline') : state === 'failed' ? t('public.failed') : null
  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (next) return
        if (state === 'sent') {
          setReason('not-theirs')
          setNote('')
        }
        setState('idle')
      }}
      title={t(kind === 'song' ? 'public.reportTitle' : 'public.reportPatternTitle')}
      dismiss={state === 'sent' ? 'done' : 'cancel'}
      submit={
        account && state !== 'sent'
          ? {
              label: t('public.send'),
              onSubmit: () => void send(),
              reason: online ? undefined : t('common:actOffline'),
              busy: state === 'sending',
              error: problem,
            }
          : undefined
      }
    >
      <p role="status" className="text-sm text-pretty text-muted-foreground">
        {!account
          ? t('public.signInToReport')
          : state === 'sent'
            ? t('public.reported')
            : t('public.reportBody')}
      </p>
      {!account ? (
        <Button size="large" render={<Link to="/account/sign-in" />}>
          {t('public.signIn')}
        </Button>
      ) : state === 'sent' ? null : (
        <>
          <Choice
            look="chips"
            label={t('public.reasons.label')}
            value={reason}
            options={REASONS.map((value) => ({ value, label: t(`public.reasons.${value}`) }))}
            onChange={setReason}
          />
          <Field
            rows={3}
            label={t('public.note')}
            value={note}
            maxLength={NOTE_MAX}
            onChange={setNote}
          />
        </>
      )}
    </Dialog>
  )
}
