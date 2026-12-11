import { useMemo } from 'react'
import { useSectionHeading } from '@/entities/piece'
import { type Draft } from '@/features/edit-score'

export function useHeadings(draft: Draft): readonly string[] {
  const named = useSectionHeading()
  const said = draft.sections.map((section) => named({ ...section.heading, lines: [] })).join('\n')
  return useMemo(() => said.split('\n'), [said])
}
