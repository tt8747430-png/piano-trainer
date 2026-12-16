import { useMemo } from 'react'
import { useSectionHeading, type Draft } from '@/entities/piece'

export function useHeadings(draft: Draft): readonly string[] {
  const named = useSectionHeading()
  const said = draft.sections.map((section) => named({ ...section.heading, lines: [] })).join('\n')
  return useMemo(() => said.split('\n'), [said])
}
