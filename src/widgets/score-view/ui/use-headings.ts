import { useMemo } from 'react'
import { isLoneVerse, useSectionHeading, type Draft } from '@/entities/piece'

export function useHeadings(draft: Draft): readonly string[] {
  const named = useSectionHeading()
  const marks = draft.sections.map(({ mark }) => mark)
  const said = isLoneVerse(marks) ? '' : marks.map(named).join('\n')
  return useMemo(() => said.split('\n'), [said])
}
