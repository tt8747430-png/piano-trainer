import type { EditsInPlace } from '@piano/ui'
import type { ReactNode } from 'react'
import { useCan, type LibraryTarget } from '@/entities/library'
import { useSetSearch } from '@/shared/lib'
import type { LearnEdit } from './learn-view'

interface LearnEditing {
  readonly editing: boolean
  action(publish: ReactNode): EditsInPlace | undefined
}

export function useLearnEdit({ edit }: LearnEdit, target: LibraryTarget): LearnEditing {
  const show = useSetSearch<LearnEdit>()
  const editable = useCan('reorder', target)
  const editing = edit && editable
  return {
    editing,
    action: (publish) =>
      editable
        ? {
            editing,
            onEdit: () => show({ edit: true }),
            onDone: () => show({ edit: false }),
            publish,
          }
        : undefined,
  }
}
