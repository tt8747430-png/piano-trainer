import { useMemo } from 'react'
import { usePatternEditing, type BookPattern } from '@/entities/pattern'
import { useRecordFirst } from '@/features/progress'
import { usePublish, type PublishItem } from '@/features/share'

export function usePatternPublish(pattern: BookPattern, name: string) {
  const editable = usePatternEditing(pattern.id) !== undefined
  const item = useMemo(
    (): PublishItem | null =>
      !editable
        ? null
        : {
            kind: 'pattern',
            sourceId: `pattern/${pattern.id}`,
            title: name,
            meta: { rh: pattern.rh, lh: pattern.lh },
            body: { name, rh: pattern.rh, lh: pattern.lh },
          },
    [editable, pattern.id, pattern.rh, pattern.lh, name],
  )
  const published = useRecordFirst('published')
  return { item, publishing: usePublish(item, published) }
}
