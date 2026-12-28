import { Link } from '@tanstack/react-router'
import { useLocale } from '@piano/ui/lib'
import { momentSaid, copyText } from '@/shared/lib'
import { openingOf } from '@/features/edit-score'
import { History } from 'lucide-react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { type ContentDraft, type Unreadable } from '@/features/edit-score'
import type { ContentKind } from '@/shared/api/content'
import type { NetResult } from '@/shared/api/network'
import { useAccount, editsContent } from '@/shared/lib/account'
import { useContentEditing } from '@/shared/lib/content-editing'
import {
  ButtonLink,
  ConfirmDialog,
  Group,
  InfoTip,
  OpensMark,
  say,
  NotOpen,
  OpeningState,
  VersionsDialog,
  CopyLinkField,
  RightsCheck,
  StandingLine,
} from '@piano/ui'
import { Button } from '@piano/ui/primitives/button'
import { useStanding } from '../model/use-standing'

export function DraftPublishScreen<T>({
  kind,
  id,
  draft,
  title,
  path,
  view,
  preview,
  unreadable,
  removable = false,
}: {
  kind: ContentKind
  id: string
  draft: ContentDraft<T>
  title: string
  path: string
  view: ReactElement
  preview: ReactNode
  unreadable: string
  removable?: boolean
}) {
  const { t } = useTranslation(['editor', 'songs'])
  const locale = useLocale()
  const { account } = useAccount()
  const editing = useContentEditing()
  const { published, setPublished, standing } = useStanding(kind, id, draft)
  const [rights, setRights] = useState(false)
  const [busy, setBusy] = useState(false)
  const [asked, setAsked] = useState<'versions' | 'unpublish' | null>(null)
  const [restoring, setRestoring] = useState<string | null>(null)
  const { load } = draft
  const run = async (
    act: () => Promise<NetResult<unknown> | Unreadable>,
    done: string,
    then?: () => void,
  ) => {
    setBusy(true)
    const result = await act()
    setBusy(false)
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
  const publish = () =>
    void run(draft.publish, t('original.published'), () => {
      setRights(false)
      setPublished(true)
    })
  return (
    <div className="flex flex-col gap-6">
      {!editsContent(account) ? (
        <NotOpen line={t('original.editorsOnly')} />
      ) : load.state !== 'ready' ? (
        <OpeningState state={openingOf(load)} onRetry={draft.reopen} />
      ) : published === null ? (
        <NotOpen kind="opening" line={t('original.opening')} />
      ) : (
        <>
          <div className="flex items-center justify-between gap-2">
            <StandingLine standing={standing} />
            <InfoTip name={t('publishPage.title')}>{t('publishPage.whyBody')}</InfoTip>
          </div>
          <Group surface="bare" title={t('publishPage.changes')}>
            <p className="px-1 text-pretty">
              {draft.drafted || !published
                ? t('publishPage.changesDrafted')
                : t('publishPage.changesNone')}
            </p>
          </Group>
          <Group surface="bare" title={t('publishPage.preview')}>
            {preview}
          </Group>
          {published ? (
            <Group surface="bare" title={t('publishPage.link')} className="gap-3">
              <CopyLinkField
                url={`${window.location.origin}${path}`}
                onCopy={() =>
                  void copyText(`${window.location.origin}${path}`).then((copied) =>
                    say(t(copied ? 'songs:public.linkCopied' : 'songs:public.linkNotCopied')),
                  )
                }
              />
              <ButtonLink variant="outline" size="lg" render={view}>
                {t('publishPage.view')}
              </ButtonLink>
              <Button
                variant="ghost"
                size="lg"
                className="justify-between"
                onClick={() => setAsked('versions')}
              >
                <span className="flex items-center gap-2">
                  <History aria-hidden />
                  {t('publishPage.versions')}
                </span>
                <OpensMark />
              </Button>
            </Group>
          ) : null}
          <div className="mt-auto flex flex-col gap-3 pt-4">
            <RightsCheck checked={rights} onChange={setRights} terms={<Link to="/legal/terms" />} />
            <Button
              size="lg"
              disabled={busy || !rights || (published === true && !draft.drafted)}
              onClick={publish}
            >
              {published ? t('publishPage.publishNew') : t('publishPage.publish')}
            </Button>
            {published && removable ? (
              <Button
                size="lg"
                variant="outline"
                className="text-destructive"
                disabled={busy}
                onClick={() => setAsked('unpublish')}
              >
                {t('publishPage.unpublish')}
              </Button>
            ) : null}
          </div>
        </>
      )}
      <VersionsDialog
        open={asked === 'versions'}
        onOpenChange={(open) => (open ? undefined : setAsked(null))}
        title={title}
        busy={busy}
        versions={draft.versions}
        dateSaid={(at) => momentSaid(at, locale)}
        onRestore={(version) => {
          setAsked(null)
          setRestoring(version)
        }}
      />
      <ConfirmDialog
        open={restoring !== null}
        onOpenChange={(open) => (open ? undefined : setRestoring(null))}
        title={t('publishPage.restoreTitle')}
        body={t('publishPage.restoreBody')}
        action={t('original.restore')}
        onConfirm={() => {
          const version = restoring
          setRestoring(null)
          if (version) void run(() => draft.restore(version), t('original.restored'), draft.reopen)
        }}
      />
      <ConfirmDialog
        open={asked === 'unpublish'}
        onOpenChange={(open) => (open ? undefined : setAsked(null))}
        title={t('publishPage.unpublishTitle', { title })}
        body={t('publishPage.unpublishBody')}
        action={t('publishPage.unpublish')}
        onConfirm={() => {
          setAsked(null)
          void run(
            () => editing.unpublish(kind, id),
            t('publishPage.unpublished'),
            () => setPublished(false),
          )
        }}
      />
    </div>
  )
}
