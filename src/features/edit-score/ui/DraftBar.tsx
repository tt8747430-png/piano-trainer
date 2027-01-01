import { Check, CloudCheck, CloudOff, FileDown, FileUp, Trash2 } from 'lucide-react'
import { type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import {
  ActionMenu,
  confirm,
  Group,
  type MenuAction,
  Row,
  Button,
  Spinner,
  useFocusKept,
} from '@piano/ui'
import type { ContentDraft } from '../model/use-content-draft'
import { useDraftPublishing, type PublishedDraft } from './use-draft-publishing'

type DraftState = Pick<ContentDraft, 'drafted' | 'saved' | 'reopen' | 'keepMine'>

function statusKey(draft: DraftState) {
  if (draft.saved === 'saving') return 'original.saving' as const
  if (draft.saved === 'offline') return 'original.notSavedOffline' as const
  if (draft.saved === 'failed') return 'original.notSaved' as const
  if (draft.saved === 'changed') return 'original.changedElsewhere' as const
  if (!draft.drafted) return 'original.asPublished' as const
  return draft.saved === 'saved' ? ('original.saved' as const) : ('original.drafted' as const)
}

export function DraftStatus({
  draft,
  compact = true,
  className,
}: {
  draft: DraftState
  compact?: boolean
  className?: string
}) {
  const { t } = useTranslation('editor')
  const unsaved = draft.saved === 'offline' || draft.saved === 'failed' || draft.saved === 'changed'
  const openTheirs = async () => {
    const agreed = await confirm({
      title: t('original.openTheirsTitle'),
      body: t('original.openTheirsBody'),
      action: t('original.openTheirs'),
    })
    if (agreed) draft.reopen()
  }
  const said = t(statusKey(draft))
  const Icon = unsaved
    ? CloudOff
    : draft.saved === 'saving'
      ? Spinner
      : draft.drafted
        ? CloudCheck
        : Check
  return (
    <>
      <span
        role="status"
        title={said}
        className={cn(
          'inline-flex min-w-0 shrink items-center gap-2 text-sm text-muted-foreground',
          unsaved && 'text-destructive-text',
          className,
        )}
      >
        <Icon aria-hidden className="size-4 shrink-0" />
        <span className={cn('truncate', compact && 'max-sm:sr-only')}>{said}</span>
      </span>
      {draft.saved === 'changed' ? (
        <ActionMenu
          label={t('original.chooseDraft')}
          button={
            <Button tone="outline" className="shrink-0">
              {t('original.chooseDraft')}
            </Button>
          }
          actions={[
            {
              key: 'theirs',
              label: t('original.openTheirs'),
              icon: FileDown,
              onSelect: () => void openTheirs(),
            },
            {
              key: 'mine',
              label: t('original.keepMine'),
              icon: FileUp,
              onSelect: () => void draft.keepMine(),
            },
          ]}
        />
      ) : null}
    </>
  )
}

export function DraftActions({
  draft,
  unreadable,
  onReset,
  more = [],
  toPublish,
}: {
  draft: PublishedDraft
  more?: readonly MenuAction[]
  unreadable: string
  onReset: () => void
  toPublish: ReactElement
}) {
  const { t } = useTranslation('editor')
  const { askToDiscard } = useDraftPublishing({ draft, unreadable, onReset })
  return (
    <>
      <ActionMenu
        label={t('original.more')}
        actions={[
          ...more,
          {
            key: 'discard',
            label: t('original.discard'),
            icon: Trash2,
            destructive: true,
            hidden: !draft.drafted,
            onSelect: askToDiscard,
          },
        ]}
      />
      <Button tone="primary" className="shrink-0" render={toPublish}>
        {t('original.publish')}
      </Button>
    </>
  )
}

export function PublishDraftButton({
  draft,
  unreadable,
  onReset,
  compact = false,
}: {
  draft: PublishedDraft
  unreadable: string
  onReset: () => void
  compact?: boolean
}) {
  const { t } = useTranslation('editor')
  const { busy, publish } = useDraftPublishing({ draft, unreadable, onReset })
  const undecided = draft.saved === 'changed'
  useFocusKept(draft.drafted)
  return (
    <>
      <DraftStatus draft={draft} compact={compact || draft.drafted || undecided} className="me-2" />
      {draft.drafted && !undecided ? (
        <Button tone="primary" className="shrink-0" waiting={busy} onClick={() => void publish()}>
          {t('original.publish')}
        </Button>
      ) : null}
    </>
  )
}

export function DraftHistoryRows({
  draft,
  title,
  status,
  unreadable,
  onReset,
}: {
  draft: PublishedDraft
  title: string
  status: string | undefined
  unreadable: string
  onReset: () => void
}) {
  const { t } = useTranslation('editor')
  const { busy, publish, askToDiscard, showVersions, versionsOf } = useDraftPublishing({
    draft,
    unreadable,
    onReset,
  })
  return (
    <>
      <Group title={t('original.draft')}>
        <Row as="static" title={t('publishPage.status')} value={status} />
        <Row opens title={t('original.versions')} onClick={showVersions} />
      </Group>
      {draft.drafted ? (
        <Group>
          <Row
            tone="link"
            title={t('original.publishChanges')}
            disabled={busy}
            onClick={() => void publish()}
          />
          <Row tone="destructive" title={t('original.discard')} onClick={askToDiscard} />
        </Group>
      ) : null}
      {versionsOf(title)}
    </>
  )
}
