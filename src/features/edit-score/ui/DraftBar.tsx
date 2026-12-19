import { CloudCheck, CloudOff, Ellipsis, History, LoaderCircle, Trash2 } from 'lucide-react'
import { useState, type ReactElement } from 'react'
import { useTranslation } from 'react-i18next'
import { SOURCE_UNPUBLISHED, SOURCE_UNWRITABLE } from '@/shared/api/content-editing'
import { cn } from '@/shared/lib'
import { ActionMenu, ButtonLink, Group, type MenuAction, RoundButton, Row, say } from '@/shared/ui'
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

export interface ToPublish {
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
  const failed = (reason: string, code?: string) =>
    say(
      reason === 'unreadable'
        ? unreadable
        : reason === 'offline'
          ? t('original.actionOffline')
          : code === SOURCE_UNPUBLISHED
            ? t('original.sourceUnpublished')
            : code === SOURCE_UNWRITABLE
              ? t('original.sourceUnwritable')
              : t('original.actionFailed'),
    )
  const publish = async () => {
    setBusy(true)
    const kept = await draft.versions()
    const before = kept.ok ? kept.value[0] : undefined
    const result = await draft.publish()
    setBusy(false)
    if (!result.ok) return failed(result.reason, 'code' in result ? result.code : undefined)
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
      <Group title={t('original.draft')}>
        <Row
          as="static"
          title={t('publishPage.status')}
          control={<span className="text-muted-foreground">{status}</span>}
        />
        <Row opens title={t('original.versions')} onClick={() => ask.setAsked('versions')} />
      </Group>
      {draft.drafted ? (
        <Group>
          <Row
            tone="link"
            title={t('original.publishChanges')}
            disabled={busy}
            onClick={() => void publish()}
          />
          <Row
            tone="danger"
            title={t('original.discard')}
            onClick={() => ask.setAsked('discard')}
          />
        </Group>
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
