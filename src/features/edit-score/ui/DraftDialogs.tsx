import { useLocale } from '@piano/ui/lib'
import { momentSaid } from '@/shared/lib'
import { useTranslation } from 'react-i18next'
import type { NetResult } from '@/shared/api/network'
import { ConfirmDialog, say, PublishedVersionsDialog } from '@piano/ui'
import type { ContentDraft, Unreadable } from '../model/use-content-draft'
import type { DraftAsk } from '../model/use-draft-ask'

export type DraftActing = Pick<
  ContentDraft,
  'drafted' | 'saved' | 'publish' | 'discard' | 'versions' | 'restore'
>

export function DraftDialogs({
  ask,
  draft,
  title,
  unreadable,
  onReset,
}: {
  ask: DraftAsk
  draft: DraftActing
  title: string
  unreadable: string
  onReset: () => void
}) {
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const { asked, setAsked, busy, setBusy } = ask
  const run = async (
    act: () => Promise<NetResult<unknown> | Unreadable>,
    done: string,
    then?: () => void,
  ) => {
    setBusy(true)
    const result = await act()
    setBusy(false)
    setAsked(null)
    if (result.ok) {
      say(done)
      then?.()
      return
    }
    say(
      result.reason === 'unreadable'
        ? unreadable
        : result.reason === 'offline'
          ? t('original.actionOffline')
          : t('original.actionFailed'),
    )
  }
  return (
    <>
      <ConfirmDialog
        open={asked === 'publish'}
        onOpenChange={(open) => !open && setAsked(null)}
        title={t('original.publishTitle', { title })}
        body={t('original.publishBody')}
        cancel={t('original.cancel')}
        action={t('original.publish')}
        destructive={false}
        busy={busy}
        onConfirm={() => void run(draft.publish, t('original.published'))}
      />

      <ConfirmDialog
        open={asked === 'discard'}
        onOpenChange={(open) => !open && setAsked(null)}
        title={t('original.discardTitle')}
        body={t('original.discardBody')}
        cancel={t('original.cancel')}
        action={t('original.discard')}
        busy={busy}
        onConfirm={() => void run(draft.discard, t('original.discarded'), onReset)}
      />

      <PublishedVersionsDialog
        open={asked === 'versions'}
        onOpenChange={(open) => !open && setAsked(null)}
        title={title}
        busy={busy}
        versions={draft.versions}
        dateSaid={(at) => momentSaid(at, locale)}
        onRestore={(version) =>
          void run(() => draft.restore(version), t('original.restored'), onReset)
        }
      />
    </>
  )
}
