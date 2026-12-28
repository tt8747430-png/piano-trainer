import { useLocale } from '@piano/ui/lib'
import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { NetResult } from '@/shared/api/network'
import { momentSaid } from '@/shared/lib'
import { confirm, PublishedVersionsDialog, say } from '@piano/ui'
import type { ContentDraft, Unreadable } from '../model/use-content-draft'

export type DraftActing = Pick<
  ContentDraft,
  'drafted' | 'saved' | 'publish' | 'discard' | 'versions' | 'restore'
>

export function useDraftAsking({
  draft,
  title,
  unreadable,
  onReset,
}: {
  draft: DraftActing
  title: string
  unreadable: string
  onReset: () => void
}): {
  askToPublish: () => void
  askToDiscard: () => void
  showVersions: () => void
  versions: ReactNode
} {
  const { t } = useTranslation('editor')
  const locale = useLocale()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const problemOf = async (act: () => Promise<NetResult<unknown> | Unreadable>) => {
    const result = await act()
    if (result.ok) return null
    if (result.reason === 'unreadable') return unreadable
    return t(result.reason === 'offline' ? 'original.actionOffline' : 'original.actionFailed')
  }
  const askToPublish = async () => {
    const published = await confirm({
      title: t('original.publishTitle', { title }),
      body: t('original.publishBody'),
      action: t('original.publish'),
      cancel: t('original.cancel'),
      destructive: false,
      act: () => problemOf(draft.publish),
    })
    if (published) say(t('original.published'))
  }
  const askToDiscard = async () => {
    const discarded = await confirm({
      title: t('original.discardTitle'),
      body: t('original.discardBody'),
      action: t('original.discard'),
      cancel: t('original.cancel'),
      act: () => problemOf(draft.discard),
    })
    if (!discarded) return
    say(t('original.discarded'))
    onReset()
  }
  const restore = async (version: string) => {
    setBusy(true)
    const problem = await problemOf(() => draft.restore(version))
    setBusy(false)
    setOpen(false)
    say(problem ?? t('original.restored'))
    if (problem === null) onReset()
  }
  return {
    askToPublish: () => void askToPublish(),
    askToDiscard: () => void askToDiscard(),
    showVersions: () => setOpen(true),
    versions: (
      <PublishedVersionsDialog
        open={open}
        onOpenChange={setOpen}
        title={title}
        busy={busy}
        versions={draft.versions}
        dateSaid={(at) => momentSaid(at, locale)}
        onRestore={(version) => void restore(version)}
      />
    ),
  }
}
