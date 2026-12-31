import { useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { type DraftStaff } from '@/entities/piece'
import { useEditorState } from './editor-context'

type StaffHead = Pick<DraftStaff, 'name' | 'clef' | 'extra'>

export function useStaffHeads(): readonly StaffHead[] {
  const names = useEditorState(useShallow((state) => state.draft.staves.map(({ name }) => name)))
  const clefs = useEditorState(useShallow((state) => state.draft.staves.map(({ clef }) => clef)))
  const extras = useEditorState(useShallow((state) => state.draft.staves.map(({ extra }) => extra)))
  return useMemo(
    () =>
      clefs.map((clef, place) => {
        const name = names[place]
        const extra = extras[place]
        return { clef, ...(name === undefined ? {} : { name }), ...(extra ? { extra } : {}) }
      }),
    [names, clefs, extras],
  )
}
