import type { EditAction } from '@piano/ui'
import { useState } from 'react'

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
