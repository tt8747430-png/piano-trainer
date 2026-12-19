import { withEveryStaff, type Draft, type DraftNote } from '@/entities/piece'

export function firstSystem(draft: Draft): Draft {
  const [section] = draft.sections
  const [system] = section?.systems ?? []
  if (!section || !system) return draft
  if (draft.sections.length === 1 && section.systems.length === 1) return draft
  const end = system.reduce((ticks, bar) => ticks + bar.ticks, 0)
  const within = (notes: readonly DraftNote[]): DraftNote[] =>
    notes
      .filter((n) => n.startTick < end)
      .map((n) =>
        n.startTick + n.durationTicks > end ? { ...n, durationTicks: end - n.startTick } : n,
      )
  return withEveryStaff({ ...draft, sections: [{ ...section, systems: [system] }] }, within)
}
