import { isOneOf } from '@piano/ui/lib'
import { useMemo } from 'react'
import { type DraftStaff } from '@/entities/piece'
import { isRecord } from '@/shared/lib'
import { CLEFS } from '@piano/music'
import { useEditorState } from './editor-context'

type StaffHead = Pick<DraftStaff, 'name' | 'clef'>

const isClef = isOneOf(CLEFS)

function headsOf(key: string): StaffHead[] {
  const heads: unknown = JSON.parse(key)
  if (!Array.isArray(heads)) return []
  return heads.flatMap((head: unknown) => {
    if (!isRecord(head) || !isClef(head.clef)) return []
    const { name, clef } = head
    if (typeof name === 'string') return [{ name, clef }]
    if (isRecord(name) && typeof name.en === 'string' && typeof name.ru === 'string')
      return [{ name: { en: name.en, ru: name.ru }, clef }]
    return [{ clef }]
  })
}

export function useStaffHeads(): readonly StaffHead[] {
  const key = useEditorState((state) =>
    JSON.stringify(state.draft.staves.map(({ name, clef }) => ({ name, clef }))),
  )
  return useMemo(() => headsOf(key), [key])
}
