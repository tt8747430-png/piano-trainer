import { useState } from 'react'
import type { EditAction } from '@/shared/ui'

export function useArrangeMode(): { readonly editing: boolean; readonly edit: EditAction } {
  const [editing, setEditing] = useState(false)
  return {
    editing,
    edit: {
      editing,
      onEdit: () => setEditing(true),
      onDone: () => setEditing(false),
    },
  }
}
