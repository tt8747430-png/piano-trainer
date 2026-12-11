import { keyText } from '@/entities/piece'
import type { SectionKind } from '@/shared/lib/arrangement'
import type { Key } from '@/shared/lib/music'
import type { Draft, DraftSection } from './draft'
import { slotsOf, withSlots, type Heading } from './structure'
import { sectionKey } from './timeline'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const sameHeading = (a: Heading, b: Heading): boolean =>
  a.kind === b.kind &&
  a.n === b.n &&
  a.label === b.label &&
  a.last === b.last &&
  a.detail?.en === b.detail?.en &&
  a.detail?.ru === b.detail?.ru &&
  a.key === b.key &&
  a.meter === b.meter

const keptOf = ({ key, meter, detail }: Heading): Pick<Heading, 'key' | 'meter' | 'detail'> => ({
  ...(key === undefined ? {} : { key }),
  ...(meter === undefined ? {} : { meter }),
  ...(detail === undefined ? {} : { detail }),
})

function named(
  kind: SectionKind,
  before: readonly DraftSection[],
  all: readonly DraftSection[],
): Heading {
  if (kind === 'verse')
    return { kind, n: before.filter((section) => section.heading.kind === 'verse').length + 1 }
  if (kind === 'part') {
    const used = new Set(all.map((section) => section.heading.label))
    return { kind, label: [...LETTERS].find((letter) => !used.has(letter)) ?? 'A' }
  }
  return { kind }
}

function countVerses(draft: Draft, from: number, atLeast: number, by: 1 | -1): Draft {
  let changed = false
  const sections = draft.sections.map((section, i) => {
    const { heading } = section
    if (i < from || heading.kind !== 'verse' || heading.n === undefined || heading.n < atLeast)
      return section
    changed = true
    return { ...section, heading: { ...heading, n: heading.n + by } }
  })
  return changed ? { ...draft, sections } : draft
}

export function versesInOrder(draft: Draft): Draft {
  let count = 0
  let changed = false
  const sections = draft.sections.map((section) => {
    const { heading } = section
    if (heading.kind !== 'verse' || heading.n === undefined) return section
    count += 1
    if (heading.n === count) return section
    changed = true
    return { ...section, heading: { ...heading, n: count } }
  })
  return changed ? { ...draft, sections } : draft
}

const withoutVerse = (draft: Draft, index: number, heading: Heading | undefined): Draft =>
  heading?.kind === 'verse' && heading.n !== undefined
    ? countVerses(draft, index + 1, heading.n + 1, -1)
    : draft

const withVerse = (draft: Draft, index: number, heading: Heading): Draft =>
  heading.kind === 'verse' && heading.n !== undefined
    ? countVerses(draft, index + 1, heading.n, 1)
    : draft

export function setSectionKind(draft: Draft, index: number, kind: SectionKind): Draft {
  const section = draft.sections[index]
  if (!section) return draft
  const others = draft.sections.filter((other) => other !== section)
  const heading: Heading = {
    ...named(kind, draft.sections.slice(0, index), others),
    ...keptOf(section.heading),
  }
  if (sameHeading(heading, section.heading)) return draft
  const renamed: Draft = {
    ...draft,
    sections: draft.sections.map((other) => (other === section ? { ...other, heading } : other)),
  }
  return withVerse(withoutVerse(renamed, index, section.heading), index, heading)
}

export function setSectionWords(draft: Draft, index: number, words: string): Draft {
  const section = draft.sections[index]
  if (!section) return draft
  const typed = words.trim().slice(0, 40)
  const { detail: _was, ...rest } = section.heading
  const heading: Heading = typed === '' ? rest : { ...rest, detail: { en: typed, ru: typed } }
  if (sameHeading(heading, section.heading)) return draft
  return {
    ...draft,
    sections: draft.sections.map((other) => (other === section ? { ...other, heading } : other)),
  }
}

export function setSectionKey(draft: Draft, index: number, key: Key): Draft {
  if (!draft.sections[index]) return draft
  const was = keyText(sectionKey(draft, index))
  const now = keyText(key)
  if (was === now) return draft
  const home = keyText(draft.key)
  let running = true
  const sections = draft.sections.map((section, i) => {
    if (i < index || !running) return section
    if (keyText(sectionKey(draft, i)) !== was) {
      running = false
      return section
    }
    const { key: _was, ...rest } = section.heading
    return { ...section, heading: now === home ? rest : { ...rest, key: now } }
  })
  return { ...draft, sections }
}

export function newSection(draft: Draft, index: number): Draft {
  const slots = slotsOf(draft)
  const slot = slots[index]
  if (!slot || slot.newSection) return draft
  const containing = slots.slice(0, index).filter((other) => other.newSection).length - 1
  const was = draft.sections[containing]?.heading ?? { kind: 'verse' }
  const heading: Heading = {
    ...named(was.kind, draft.sections.slice(0, containing + 1), draft.sections),
    ...keptOf(was),
  }
  const split = withSlots(
    draft,
    slots.map((other, i) =>
      i === index ? { ...other, newLine: true, newSection: heading } : other,
    ),
  )
  return withVerse(split, containing + 1, heading)
}

export function moveSection(draft: Draft, index: number, to: number): Draft {
  if (index < 1) return draft
  const slots = slotsOf(draft)
  const starts = slots.flatMap((slot, i) => (slot.newSection ? [i] : []))
  const from = starts[index]
  const before = starts[index - 1]
  if (from === undefined || before === undefined || to === from) return draft
  if (to <= before || to >= (starts[index + 1] ?? slots.length)) return draft
  const heading = slots[from]?.newSection ?? null
  return withSlots(
    draft,
    slots.map((slot, i) => {
      if (i === from) return { ...slot, newSection: null, newLine: true }
      if (i === to) return { ...slot, newSection: heading, newLine: true }
      return slot
    }),
  )
}

export function joinSection(draft: Draft, index: number): Draft {
  const joined = draft.sections[index]
  if (index < 1 || !joined) return draft
  const slots = slotsOf(draft)
  let seen = -1
  const merged = withSlots(
    draft,
    slots.map((slot) => {
      if (!slot.newSection) return slot
      seen += 1
      return seen === index ? { ...slot, newSection: null, newLine: true } : slot
    }),
  )
  return withoutVerse(merged, index - 1, joined.heading)
}
