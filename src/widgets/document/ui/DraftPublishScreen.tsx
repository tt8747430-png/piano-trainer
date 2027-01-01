import { Link } from '@tanstack/react-router'
import { copyText } from '@/shared/lib'
import { Copy, History } from 'lucide-react'
import { useState, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  openingOf,
  useDraftPublishing,
  useProblemWords,
  type ContentDraft,
} from '@/features/edit-score'
import type { ContentKind } from '@/shared/api/content'
import { useAccount, editsContent } from '@/shared/lib/account'
import { useContentEditing } from '@/shared/lib/content-editing'
import { Button, confirm, Group, Row, say, Checkbox, StatusMessage, StatusDot } from '@piano/ui'
import { useStanding } from '../model/use-standing'

const STANDING_DOT = { unpublished: 'idle', published: 'good', changed: 'attention' } as const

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
  const { t } = useTranslation(['editor', 'songs', 'common'])
  const { account, ready } = useAccount()
  const editing = useContentEditing()
  const { published, unread, setPublished, standing } = useStanding(kind, id, draft)
  const [rights, setRights] = useState(false)
  const { load } = draft
  const wordsOf = useProblemWords(unreadable)
  const publishing = useDraftPublishing({ draft, unreadable, onReset: draft.reopen })
  const url = `${window.location.origin}${path}`
  const publishable = draft.drafted || published === false
  const publish = async () => {
    if (!(await publishing.publish())) return
    setRights(false)
    setPublished(true)
  }
  const askToUnpublish = async () => {
    const yes = await confirm({
      title: t('publishPage.unpublishTitle', { title }),
      body: t('publishPage.unpublishBody'),
      action: t('publishPage.unpublish'),
      act: async () => {
        const result = await editing.unpublish(kind, id)
        return result.ok ? null : wordsOf(result)
      },
    })
    if (!yes) return
    say(t('publishPage.unpublished'))
    setPublished(false)
  }
  return (
    <div className="flex flex-col gap-6">
      {!ready ? (
        <StatusMessage kind="loading" />
      ) : !editsContent(account) ? (
        <StatusMessage kind="locked" title={t('original.editorsOnly')} />
      ) : load.state !== 'ready' ? (
        <StatusMessage kind={openingOf(load)} onRetry={draft.reopen} />
      ) : unread ? (
        <StatusMessage kind={unread} onRetry={draft.reopen} />
      ) : published === null ? (
        <StatusMessage kind="loading" />
      ) : (
        <>
          <StatusDot state={STANDING_DOT[standing]}>
            {t(`publishPage.standing.${standing}`)}
          </StatusDot>
          {published ? (
            <Group surface="bare" title={t('publishPage.changes')}>
              <p className="text-pretty">
                {draft.drafted ? t('publishPage.changesDrafted') : t('publishPage.changesNone')}
              </p>
            </Group>
          ) : null}
          <Group surface="bare" title={t('publishPage.preview')} info={t('publishPage.whyBody')}>
            {preview}
          </Group>
          {published ? (
            <Group surface="bare" title={t('publishPage.link')}>
              <div className="flex min-h-14 items-center gap-2 rounded-control bg-muted pe-2 ps-4">
                <span className="min-w-0 flex-1 truncate text-muted-foreground select-text">
                  {url}
                </span>
                <Button
                  tone="ghost"
                  icon={Copy}
                  label={t('songs:public.copyLink')}
                  onClick={() =>
                    void copyText(url).then((copied) =>
                      say(t(copied ? 'songs:public.linkCopied' : 'songs:public.linkNotCopied')),
                    )
                  }
                />
              </div>
              <Button tone="outline" size="large" render={view}>
                {t('publishPage.view')}
              </Button>
              <Group>
                <Row
                  icon={History}
                  title={t('publishPage.versions')}
                  opens
                  onClick={() => publishing.showVersions()}
                />
              </Group>
            </Group>
          ) : null}
          <div className="mt-auto flex flex-col gap-3 pt-4 empty:hidden">
            {publishable ? (
              <>
                <Checkbox
                  checked={rights}
                  onCheckedChange={setRights}
                  label={
                    <>
                      {t(
                        kind === 'piece' ? 'songs:public.rights' : 'songs:public.rightsNoComposer',
                      )}{' '}
                      <Link to="/legal/terms" className="inline-link">
                        {t('songs:public.terms')}
                      </Link>
                    </>
                  }
                />
                <Button
                  size="large"
                  waiting={publishing.busy}
                  reason={rights ? undefined : t('songs:public.needsRights')}
                  onClick={() => void publish()}
                >
                  {published ? t('publishPage.publishNew') : t('publishPage.publish')}
                </Button>
              </>
            ) : null}
            {published && removable ? (
              <Button
                size="large"
                tone="destructive-ghost"
                disabled={publishing.busy}
                onClick={() => void askToUnpublish()}
              >
                {t('publishPage.unpublish')}
              </Button>
            ) : null}
          </div>
        </>
      )}
      {publishing.versionsOf(title)}
    </div>
  )
}
