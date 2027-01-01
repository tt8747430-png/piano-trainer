import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { ContentKind } from '@/shared/api/content'
import { useContentEditing } from '@/shared/lib/content-editing'
import { confirm, say } from '@piano/ui'
import { useProblemWords } from './use-problem-words'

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
}): () => Promise<void> {
  const { t } = useTranslation('editor')
  const editing = useContentEditing()
  const wordsOf = useProblemWords()
  const [neverPublished, setNeverPublished] = useState(false)
  useEffect(() => {
    if (!enabled) return
    let current = true
    void editing.published(kind, id).then((result) => {
      if (current) setNeverPublished(!result.ok && result.reason === 'refused')
    })
    return () => {
      current = false
    }
  }, [editing, kind, id, enabled])
  return async () => {
    const yes = await confirm({
      title: t('remove.deleteTitle', { title }),
      body: t('remove.deleteBody'),
      action: t('remove.delete'),
      ...(neverPublished ? {} : { typed: title }),
    })
    if (!yes) return
    const result = await editing.remove(kind, id)
    if (!result.ok) {
      say(wordsOf(result))
      return
    }
    say(t('remove.deleted'))
    onDeleted()
  }
}
