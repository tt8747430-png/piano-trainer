import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ReportReason } from '@/shared/api/public-library'
import { useOnline } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { usePublicLibrary } from '@/shared/lib/public-library'
import { AdaptiveDialog, Button, Choice, TextField } from '@piano/ui'

const REASONS = [
  'not-theirs',
  'offensive',
  'spam',
  'broken',
] as const satisfies readonly ReportReason[]
const NOTE_MAX = 1000

export function ReportDialog({
  itemId,
  open,
  onOpenChange,
}: {
  itemId: string
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const { t } = useTranslation('songs')
  const library = usePublicLibrary()
  const { account } = useAccount()
  const online = useOnline()
  const [reason, setReason] = useState<ReportReason>('not-theirs')
  const [note, setNote] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle')
  const send = async () => {
    setState('sending')
    const result = await library.report(itemId, reason, note.trim())
    setState(result.ok ? 'sent' : 'failed')
  }
  const problem = !online ? t('public.offline') : state === 'failed' ? t('public.failed') : null
  return (
    <AdaptiveDialog
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next)
        if (!next) setState('idle')
      }}
      title={t('public.reportTitle')}
      dismiss={state === 'sent' ? 'done' : 'cancel'}
      submit={
        account && state !== 'sent'
          ? {
              label: t('public.send'),
              onSubmit: () => void send(),
              disabled: !online,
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
          <TextField
            rows={3}
            label={t('public.note')}
            value={note}
            maxLength={NOTE_MAX}
            onChange={setNote}
          />
        </>
      )}
    </AdaptiveDialog>
  )
}
