import type { PlacedNote } from '@piano/music/arrangement'
import { cutNote } from './cut-note'
import { pedalTakenOut } from './pedal-in'
import { timeMoved } from './spans'
import type { Tick } from '@piano/music'
import {
  byTime,
  resectioned,
  retimed,
  withEveryStaff,
  type Draft,
  type DraftBar,
  type SectionMark,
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

export function withSlots(draft: Draft, slots: readonly Slot[]): Draft {
  const sections = sectionsOf(slots)
  const held = sections.map(({ mark }) => draft.sections.findIndex((was) => was.mark === mark))
  return { ...resectioned(draft, held), sections }
}

type HeldAcross = 'cut' | 'stretched'

function spliceNotes(
  notes: readonly PlacedNote[],
  at: Tick,
  removed: Tick,
  inserted: Tick,
  held: HeldAcross,
): PlacedNote[] {
  const spliced = notes.flatMap((n) => {
    if (n.startTick >= at + removed) return [{ ...n, startTick: n.startTick + inserted - removed }]
    const end = n.startTick + n.durationTicks
    const left = end - (at + removed)
    if (n.startTick >= at)
      return left > 0
        ? cutNote(n, at + removed)
            .slice(1)
            .map((rest) => ({ ...rest, startTick: at }))
        : []
    if (end <= at) return [n]
    if (left > 0 && removed === 0 && held === 'cut')
      return cutNote(n, at).map((part, i) =>
        i === 0 ? part : { ...part, startTick: part.startTick + inserted },
      )
    return left > 0
      ? [{ ...n, durationTicks: n.durationTicks + inserted - removed }]
      : [{ ...n, durationTicks: at - n.startTick }]
  })
  return spliced.sort(byTime)
}

export function spliceAll(
  draft: Draft,
  at: Tick,
  removed: Tick,
  inserted: Tick,
  held: HeldAcross = 'cut',
): Draft {
  const later = (tick: Tick) => tick >= at + removed
  const shifted = (tick: Tick) => tick + inserted - removed
  const starts = (tick: Tick) => (later(tick) ? [shifted(tick)] : tick >= at ? [] : [tick])
  return {
    ...timeMoved(
      withEveryStaff(retimed(draft, starts), (notes) =>
        spliceNotes(notes, at, removed, inserted, held),
      ),
      (tick) => (later(tick) ? shifted(tick) : tick > at ? null : tick),
    ),
    pedal: pedalTakenOut(draft.pedal, { from: at, to: at + removed }, inserted),
    moved: [...(draft.moved ?? []), { at, removed, inserted }],
  }
}
