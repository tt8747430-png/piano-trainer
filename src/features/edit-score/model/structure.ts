import { timeMoved } from './spans'
import type { Tick } from '@/shared/lib/music'
import {
  withEveryStaff,
  type Draft,
  type DraftBar,
  type SectionMark,
  type DraftNote,
  type DraftSection,
} from '@/entities/piece'

export interface Slot {
  readonly bar: DraftBar
  readonly systemBreak: boolean
  readonly newSection: SectionMark | null
}

export function slotsOf(draft: Draft): Slot[] {
  return draft.sections.flatMap((section) =>
    section.systems.flatMap((system, l) =>
      system.map((bar, b) => ({
        bar,
        systemBreak: b === 0,
        newSection: l === 0 && b === 0 ? section.mark : null,
      })),
    ),
  )
}

function sectionsOf(slots: readonly Slot[]): DraftSection[] {
  const sections: { mark: SectionMark; systems: DraftBar[][] }[] = []
  for (const slot of slots) {
    const current = sections.at(-1)
    if (slot.newSection || !current) {
      sections.push({ mark: slot.newSection ?? { kind: 'verse' }, systems: [[slot.bar]] })
    } else if (slot.systemBreak) {
      current.systems.push([slot.bar])
    } else {
      current.systems.at(-1)?.push(slot.bar)
    }
  }
  return sections
}

export const withSlots = (draft: Draft, slots: readonly Slot[]): Draft => ({
  ...draft,
  sections: sectionsOf(slots),
})

function spliceNotes(
  notes: readonly DraftNote[],
  at: Tick,
  removed: Tick,
  inserted: Tick,
): DraftNote[] {
  return notes.flatMap((n) => {
    if (n.startTick >= at + removed) return [{ ...n, startTick: n.startTick + inserted - removed }]
    if (n.startTick >= at) return []
    return n.startTick + n.durationTicks > at ? [{ ...n, durationTicks: at - n.startTick }] : [n]
  })
}

export const spliceAll = (draft: Draft, at: Tick, removed: Tick, inserted: Tick): Draft => ({
  ...timeMoved(
    withEveryStaff(draft, (notes) => spliceNotes(notes, at, removed, inserted)),
    (tick) => (tick >= at + removed ? tick + inserted - removed : tick > at ? null : tick),
  ),
  pedal: draft.pedal.flatMap((event) =>
    event.tick >= at + removed
      ? [{ ...event, tick: event.tick + inserted - removed }]
      : event.tick >= at && event.tick < at + removed
        ? []
        : [event],
  ),
})
