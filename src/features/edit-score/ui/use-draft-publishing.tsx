import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { confirm, PublishedVersionsDialog, say } from '@piano/ui'
import type { ContentDraft } from '../model/use-content-draft'
import { useProblemWords } from '../model/use-problem-words'

export type PublishedDraft = Pick<
  ContentDraft,
  'drafted' | 'saved' | 'publish' | 'discard' | 'versions' | 'restore'
>

export function useDraftPublishing({
  draft,
  unreadable,
  onReset,
}: {
  draft: PublishedDraft
  unreadable: string
  onReset: () => void
}): {
  busy: boolean
  publish: () => Promise<boolean>
  askToDiscard: () => void
  showVersions: () => void
  versionsOf: (title: string) => ReactNode
} {
  const { t } = useTranslation(['editor', 'common'])
  const [listed, setListed] = useState(false)
  const [busy, setBusy] = useState(false)
  const wordsOf = useProblemWords(unreadable)
  const problemOf = async (act: PublishedDraft['publish'] | PublishedDraft['discard']) => {
    const result = await act()
    return result.ok ? null : wordsOf(result)
  }
  const republish = async (version: string) => {
    const problem = await problemOf(() => draft.restore(version))
    say(problem ?? t('original.unpublishedChange'))
    if (problem === null) onReset()
  }
  const publish = async () => {
    setBusy(true)
    const kept = await draft.versions()
    const before = kept.ok ? kept.value[0] : undefined
    const problem = await problemOf(draft.publish)
    setBusy(false)
    if (problem !== null) {
      say(problem)
      return false
    }
    say(
      t('original.published'),
      before ? { label: t('undo'), onClick: () => void republish(before.version) } : undefined,
    )
    return true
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
  const askToRestore = async (version: string) => {
    setListed(false)
    const restored = await confirm({
      title: t('publishPage.restoreTitle'),
      body: t('publishPage.restoreBody'),
      action: t('common:publishedVersions.restore'),
      cancel: t('original.cancel'),
      destructive: false,
      act: () => problemOf(() => draft.restore(version)),
    })
    if (!restored) return
    say(t('original.restored'))
    onReset()
  }
  return {
    busy,
    publish,
    askToDiscard: () => void askToDiscard(),
    showVersions: () => setListed(true),
    versionsOf: (title) => (
      <PublishedVersionsDialog
        open={listed}
        onOpenChange={setListed}
        title={title}
        versions={draft.versions}
        onRestore={(version) => void askToRestore(version)}
      />
    ),
  }
}
