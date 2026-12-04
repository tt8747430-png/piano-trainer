import { CloudCheck, CloudOff, Ellipsis, History, LoaderCircle, Trash2 } from 'lucide-react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import {
  ActionMenu,
  ActionRow,
  ButtonLink,
  GroupRow,
  RowButton,
  say,
  SettingsGroup,
  type MenuAction,
  RoundButton,
} from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import type { ContentDraft } from '../model/use-content-draft'
import { useDraftAsk } from '../model/use-draft-ask'
import { DraftDialogs, type DraftActing } from './DraftDialogs'

type DraftState = Pick<ContentDraft, 'drafted' | 'saved'>

function statusKey(draft: DraftState) {
  if (draft.saved === 'saving') return 'original.saving' as const
  if (draft.saved === 'offline') return 'original.notSavedOffline' as const
  if (draft.saved === 'failed') return 'original.notSaved' as const
  if (!draft.drafted) return null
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
  const key = statusKey(draft)
  if (!key) return null
  const unsaved = draft.saved === 'offline' || draft.saved === 'failed'
  const said = t(key)
  const Icon = unsaved ? CloudOff : draft.saved === 'saving' ? LoaderCircle : CloudCheck
  return (
    <p
      role="status"
      title={said}
      className={cn(
        'flex min-w-0 shrink items-center gap-1.5 text-sm text-muted-foreground',
        unsaved && 'text-destructive',
        className,
      )}
    >
      <Icon
        aria-hidden
        className={cn('size-4 shrink-0', draft.saved === 'saving' && 'motion-safe:animate-spin')}
      />
      <span className={cn('truncate', compact && 'max-sm:sr-only')}>{said}</span>
    </p>
  )
}

export function DraftSaid({ draft }: { draft: DraftState }) {
  const { t } = useTranslation('editor')
  const unsaved = draft.saved === 'offline' || draft.saved === 'failed'
  return (
    <span role="status" className={unsaved ? 'text-destructive' : undefined}>
      {t(statusKey(draft) ?? 'original.asPublished')}
    </span>
  )
}

interface ToPublish {
  readonly link: ReactElement
  readonly open: () => void
}

export function DraftActions({
  draft,
  title,
  unreadable,
  onReset,
  more = [],
  toPublish,
}: {
  draft: DraftActing
  title: string
  more?: readonly MenuAction[]
  unreadable: string
  onReset: () => void
  toPublish?: ToPublish | undefined
}) {
  const { t } = useTranslation('editor')
  const ask = useDraftAsk()
  const { setAsked, busy } = ask
  return (
    <>
      <ActionMenu
        label={t('original.more')}
        align="end"
        trigger={null}
        render={<RoundButton label={t('original.more')} icon={Ellipsis} className="shrink-0" />}
        actions={[
          ...more,
          ...(toPublish
            ? []
            : [
                {
                  key: 'versions',
                  ...(more.length > 0 ? { group: t('original.draft') } : {}),
                  label: t('original.versions'),
                  icon: History,
                  onSelect: () => setAsked('versions'),
                },
              ]),
          {
            key: 'discard',
            label: t('original.discard'),
            icon: Trash2,
            destructive: true,
            hidden: !draft.drafted,
            onSelect: () => setAsked('discard'),
          },
        ]}
      />
      {toPublish ? (
        <ButtonLink className="shrink-0 px-4" render={toPublish.link}>
          {t('original.publish')}
        </ButtonLink>
      ) : (
        <Button
          className="shrink-0 px-4"
          disabled={!draft.drafted || busy}
          onClick={() => setAsked('publish')}
        >
          {t('original.publish')}
        </Button>
      )}
      <DraftDialogs
        ask={ask}
        draft={draft}
        title={title}
        unreadable={unreadable}
        onReset={onReset}
      />
    </>
  )
}

function usePublishNow(draft: DraftActing, unreadable: string, onReset: () => void) {
  const { t } = useTranslation('editor')
  const [busy, setBusy] = useState(false)
  const failed = (reason: string) =>
    say(
      reason === 'unreadable'
        ? unreadable
        : reason === 'offline'
          ? t('original.actionOffline')
          : t('original.actionFailed'),
    )
  const publish = async () => {
    setBusy(true)
    const kept = await draft.versions()
    const before = kept.ok ? kept.value[0] : undefined
    const result = await draft.publish()
    setBusy(false)
    if (!result.ok) return failed(result.reason)
    say(
      t('original.published'),
      before
        ? {
            label: t('undo'),
            onClick: () =>
              void draft.restore(before.version).then((restored) => {
                if (!restored.ok) return failed(restored.reason)
                say(t('original.unpublishedChange'))
                onReset()
              }),
          }
        : undefined,
    )
  }
  return { busy, publish }
}

export function PublishWord({
  draft,
  unreadable,
  onReset,
}: {
  draft: DraftActing
  unreadable: string
  onReset: () => void
}) {
  const { t } = useTranslation('editor')
  const { busy, publish } = usePublishNow(draft, unreadable, onReset)
  return (
    <Button
      variant="bar"
      className="shrink-0 px-4"
      disabled={!draft.drafted || busy}
      onClick={() => void publish()}
    >
      {t(draft.drafted ? 'original.publish' : 'original.publishedWord')}
    </Button>
  )
}

export function DraftPublishing({
  draft,
  title,
  status,
  unreadable,
  onReset,
}: {
  draft: DraftActing
  title: string
  status: string | undefined
  unreadable: string
  onReset: () => void
}) {
  const { t } = useTranslation('editor')
  const ask = useDraftAsk()
  const { busy, publish } = usePublishNow(draft, unreadable, onReset)
  return (
    <>
      <SettingsGroup flush title={t('original.draft')}>
        <GroupRow label={t('publishPage.status')}>
          <span className="text-muted-foreground">{status}</span>
        </GroupRow>
        <RowButton opens title={t('original.versions')} onClick={() => ask.setAsked('versions')} />
      </SettingsGroup>
      {draft.drafted ? (
        <SettingsGroup flush>
          <ActionRow
            title={t('original.publishChanges')}
            disabled={busy}
            onClick={() => void publish()}
          />
          <ActionRow title={t('original.discard')} danger onClick={() => ask.setAsked('discard')} />
        </SettingsGroup>
      ) : null}
      <DraftDialogs
        ask={ask}
        draft={draft}
        title={title}
        unreadable={unreadable}
        onReset={onReset}
      />
    </>
  )
}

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
