import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDraftPublishing, type PublishedDraft } from './use-draft-publishing'

export interface DraftAct {
  readonly key: 'publish' | 'history' | 'discard'
  readonly label: string
  readonly onSelect: () => void
  readonly destructive?: boolean
}

export function useDraftActs({
  draft,
  title,
  unreadable,
  onReset,
  onPublish,
}: {
  draft: PublishedDraft
  title: string
  unreadable: string
  onReset: () => void
  onPublish: () => void
}): { acts: readonly DraftAct[]; versions: ReactNode } {
  const { t } = useTranslation('editor')
  const { askToDiscard, showVersions, versionsOf } = useDraftPublishing({
    draft,
    unreadable,
    onReset,
  })
  const discard: DraftAct = {
    key: 'discard',
    label: t('original.discard'),
    destructive: true,
    onSelect: askToDiscard,
  }
  const acts: DraftAct[] = [
    { key: 'publish', label: t('original.publishMore'), onSelect: onPublish },
    {
      key: 'history',
      label: t('original.publishingHistory'),
      onSelect: showVersions,
    },
    ...(draft.drafted ? [discard] : []),
  ]
  return {
    acts,
    versions: versionsOf(title),
  }
}
