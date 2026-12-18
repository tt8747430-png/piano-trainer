import {
  keyText,
  sectionKey,
  type Draft,
  type DraftSection,
  type SectionMark,
} from '@/entities/piece'
import type { SectionKind } from '@/shared/lib/arrangement'
import type { Key } from '@/shared/lib/music'
import { slotsOf, withSlots } from './structure'

const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

const sameMark = (a: SectionMark, b: SectionMark): boolean =>
  a.kind === b.kind &&
  a.n === b.n &&
  a.label === b.label &&
  a.last === b.last &&
  a.detail?.en === b.detail?.en &&
  a.detail?.ru === b.detail?.ru &&
  a.key === b.key &&
  a.meter === b.meter &&
  a.pattern === b.pattern

const keptOf = ({
  key,
  meter,
  detail,
  pattern,
}: SectionMark): Pick<SectionMark, 'key' | 'meter' | 'detail' | 'pattern'> => ({
  ...(key === undefined ? {} : { key }),
  ...(meter === undefined ? {} : { meter }),
  ...(detail === undefined ? {} : { detail }),
  ...(pattern === undefined ? {} : { pattern }),
})

function named(
  kind: SectionKind,
  before: readonly DraftSection[],
  all: readonly DraftSection[],
): SectionMark {
  if (kind === 'verse')
    return { kind, n: before.filter((section) => section.mark.kind === 'verse').length + 1 }
  if (kind === 'part') {
    const used = new Set(all.map((section) => section.mark.label))
    return { kind, label: [...LETTERS].find((letter) => !used.has(letter)) ?? 'A' }
  }
  return { kind }
}

function countVerses(draft: Draft, from: number, atLeast: number, by: 1 | -1): Draft {
  let changed = false
  const sections = draft.sections.map((section, i) => {
    const { mark } = section
    if (i < from || mark.kind !== 'verse' || mark.n === undefined || mark.n < atLeast)
      return section
    changed = true
    return { ...section, mark: { ...mark, n: mark.n + by } }
  })
  return changed ? { ...draft, sections } : draft
}

export function versesInOrder(draft: Draft): Draft {
  let count = 0
  let changed = false
  const sections = draft.sections.map((section) => {
    const { mark } = section
    if (mark.kind !== 'verse' || mark.n === undefined) return section
    count += 1
    if (mark.n === count) return section
    changed = true
    return { ...section, mark: { ...mark, n: count } }
  })
  return changed ? { ...draft, sections } : draft
}

const withoutVerse = (draft: Draft, index: number, mark: SectionMark | undefined): Draft =>
  mark?.kind === 'verse' && mark.n !== undefined
    ? countVerses(draft, index + 1, mark.n + 1, -1)
    : draft

const withVerse = (draft: Draft, index: number, mark: SectionMark): Draft =>
  mark.kind === 'verse' && mark.n !== undefined ? countVerses(draft, index + 1, mark.n, 1) : draft

export function setSectionKind(draft: Draft, index: number, kind: SectionKind): Draft {
  const section = draft.sections[index]
  if (!section) return draft
  const others = draft.sections.filter((other) => other !== section)
  const mark: SectionMark = {
    ...named(kind, draft.sections.slice(0, index), others),
    ...keptOf(section.mark),
  }
  if (sameMark(mark, section.mark)) return draft
  const renamed: Draft = {
    ...draft,
    sections: draft.sections.map((other) => (other === section ? { ...other, mark } : other)),
  }
  return withVerse(withoutVerse(renamed, index, section.mark), index, mark)
}

export function setSectionWords(draft: Draft, index: number, words: string): Draft {
  const section = draft.sections[index]
  if (!section) return draft
  const typed = words.trim().slice(0, 40)
  const { detail: _was, ...rest } = section.mark
  const mark: SectionMark = typed === '' ? rest : { ...rest, detail: { en: typed, ru: typed } }
  if (sameMark(mark, section.mark)) return draft
  return {
    ...draft,
    sections: draft.sections.map((other) => (other === section ? { ...other, mark } : other)),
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
    const { key: _was, ...rest } = section.mark
    return { ...section, mark: now === home ? rest : { ...rest, key: now } }
  })
  return { ...draft, sections }
}

export function newSection(draft: Draft, index: number): Draft {
  const slots = slotsOf(draft)
  const slot = slots[index]
  if (!slot || slot.newSection) return draft
  const containing = slots.slice(0, index).filter((other) => other.newSection).length - 1
  const was = draft.sections[containing]?.mark ?? { kind: 'verse' }
  const mark: SectionMark = {
    ...named(was.kind, draft.sections.slice(0, containing + 1), draft.sections),
    ...keptOf(was),
  }
  const split = withSlots(
    draft,
    slots.map((other, i) => (i === index ? { ...other, newLine: true, newSection: mark } : other)),
  )
  return withVerse(split, containing + 1, mark)
}

export function moveSection(draft: Draft, index: number, to: number): Draft {
  if (index < 1) return draft
  const slots = slotsOf(draft)
  const starts = slots.flatMap((slot, i) => (slot.newSection ? [i] : []))
  const from = starts[index]
  const before = starts[index - 1]
  if (from === undefined || before === undefined || to === from) return draft
  if (to <= before || to >= (starts[index + 1] ?? slots.length)) return draft
  const mark = slots[from]?.newSection ?? null
  return withSlots(
    draft,
    slots.map((slot, i) => {
      if (i === from) return { ...slot, newSection: null, newLine: true }
      if (i === to) return { ...slot, newSection: mark, newLine: true }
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
  return withoutVerse(merged, index - 1, joined.mark)
}
