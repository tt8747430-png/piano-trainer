import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ContentKind } from '@/shared/api/content'
import type { NetResult } from '@/shared/api/network'
import { useContentEditing } from '@/shared/lib/content-editing'
import { ConfirmDialog, DangerGroup, RowButton, say } from '@/shared/ui'

export function RemoveGroup({
  kind,
  id,
  title,
  onDeleted,
}: {
  kind: ContentKind
  id: string
  title: string
  onDeleted: () => void
}) {
  const { t } = useTranslation('editor')
  const editing = useContentEditing()
  const [published, setPublished] = useState(false)
  const [asked, setAsked] = useState(false)
  useEffect(() => {
    let current = true
    void editing.published(kind, id).then((result) => {
      if (current) setPublished(result.ok)
    })
    return () => {
      current = false
    }
  }, [editing, kind, id])
  const run = async (act: () => Promise<NetResult<void>>, done: string, then: () => void) => {
    const result = await act()
    setAsked(false)
    if (!result.ok)
      return say(
        t(result.reason === 'offline' ? 'original.actionOffline' : 'original.actionFailed'),
      )
    say(done)
    then()
  }
  return (
    <DangerGroup className="mt-4">
      <RowButton tone="danger" title={t('remove.delete')} onClick={() => setAsked(true)} />
      <ConfirmDialog
        open={asked}
        onOpenChange={setAsked}
        title={t('remove.deleteTitle', { title })}
        body={t('remove.deleteBody')}
        action={t('remove.delete')}
        cancel={t('original.cancel')}
        typed={published ? title : undefined}
        onConfirm={() => void run(() => editing.remove(kind, id), t('remove.deleted'), onDeleted)}
      />
    </DangerGroup>
  )
}
