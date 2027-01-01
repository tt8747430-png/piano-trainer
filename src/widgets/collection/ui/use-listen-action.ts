import { Square } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { ROW_ACTS, type RowAction } from '@piano/ui'
import type { LibraryItem } from '@/features/manage-items'

export function useListenAction({ sample }: LibraryItem): readonly RowAction[] {
  const { t } = useTranslation('common')
  if (!sample) return []
  return [
    {
      ...ROW_ACTS.play,
      ...(sample.playing ? { icon: Square } : {}),
      label: t(sample.playing ? 'stop' : 'library.listen'),
      onSelect: sample.toggle,
    },
  ]
}
