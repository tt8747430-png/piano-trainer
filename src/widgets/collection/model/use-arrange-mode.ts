import type { EditsInPlace } from '@piano/ui'
import { useState } from 'react'

export function useArrangeMode(): { readonly editing: boolean; readonly edit: EditsInPlace } {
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
