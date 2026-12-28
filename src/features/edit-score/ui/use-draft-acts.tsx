import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { ToPublish } from './DraftBar'
import { useDraftAsking, type DraftActing } from './use-draft-asking'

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
  toPublish,
}: {
  draft: DraftActing
  title: string
  unreadable: string
  onReset: () => void
  toPublish: ToPublish
}): { acts: readonly DraftAct[]; versions: ReactNode } {
  const { t } = useTranslation('editor')
  const asking = useDraftAsking({ draft, title, unreadable, onReset })
  const discard: DraftAct = {
    key: 'discard',
    label: t('original.discard'),
    destructive: true,
    onSelect: asking.askToDiscard,
  }
  const acts: DraftAct[] = [
    { key: 'publish', label: t('original.publishMore'), onSelect: toPublish.open },
    {
      key: 'history',
      label: t('original.publishingHistory'),
      onSelect: asking.showVersions,
    },
    ...(draft.drafted ? [discard] : []),
  ]
  return {
    acts,
    versions: asking.versions,
  }
}
