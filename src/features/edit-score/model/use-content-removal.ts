import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ContentKind } from '@/shared/api/content'
import { useContentEditing } from '@/shared/lib/content-editing'
import { say } from '@piano/ui'
import { type DeleteConfirm } from '@/shared/ui'

export function useContentRemoval({
  kind,
  id,
  title,
  enabled,
  onDeleted,
}: {
  kind: ContentKind
  id: string
  title: string
  enabled: boolean
  onDeleted: () => void
}): { readonly confirm: DeleteConfirm; readonly onDelete: () => void } {
  const { t } = useTranslation('editor')
  const editing = useContentEditing()
  const [published, setPublished] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let current = true
    void editing.published(kind, id).then((result) => {
      if (current) setPublished(result.ok)
    })
    return () => {
      current = false
    }
  }, [editing, kind, id, enabled])
  return {
    confirm: {
      title: t('remove.deleteTitle', { title }),
      body: t('remove.deleteBody'),
      typed: published ? title : undefined,
    },
    onDelete: () =>
      void editing.remove(kind, id).then((result) => {
        if (!result.ok)
          return say(
            t(result.reason === 'offline' ? 'original.actionOffline' : 'original.actionFailed'),
          )
        say(t('remove.deleted'))
        onDeleted()
      }),
  }
}
