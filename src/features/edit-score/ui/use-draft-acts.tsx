import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useDraftAsk } from '../model/use-draft-ask'
import type { ToPublish } from './DraftBar'
import { DraftDialogs, type DraftActing } from './DraftDialogs'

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
}): { acts: readonly DraftAct[]; dialogs: ReactNode } {
  const { t } = useTranslation('editor')
  const ask = useDraftAsk()
  const discard: DraftAct = {
    key: 'discard',
    label: t('original.discard'),
    destructive: true,
    onSelect: () => ask.setAsked('discard'),
  }
  const acts: DraftAct[] = [
    { key: 'publish', label: t('original.publishMore'), onSelect: toPublish.open },
    {
      key: 'history',
      label: t('original.publishingHistory'),
      onSelect: () => ask.setAsked('versions'),
    },
    ...(draft.drafted ? [discard] : []),
  ]
  return {
    acts,
    dialogs: (
      <DraftDialogs
        ask={ask}
        draft={draft}
        title={title}
        unreadable={unreadable}
        onReset={onReset}
      />
    ),
  }
}
