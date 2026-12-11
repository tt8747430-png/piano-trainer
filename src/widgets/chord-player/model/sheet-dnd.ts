import type { ChordPlace } from '@/shared/lib/arrangement'

type SheetDragId =
  `section-${number}` | `chord-${number}-${number}` | `end-${number}` | `key-${number}`

export type SheetDragged =
  | { readonly kind: 'section'; readonly section: number }
  | { readonly kind: 'chord'; readonly section: number; readonly index: number }
  | { readonly kind: 'end'; readonly section: number }
  | { readonly kind: 'key'; readonly index: number }

export const sectionDragId = (section: number): SheetDragId => `section-${section}`
export const chordDragId = (section: number, index: number): SheetDragId =>
  `chord-${section}-${index}`
export const endDragId = (section: number): SheetDragId => `end-${section}`
export const keyDragId = (index: number): SheetDragId => `key-${index}`

export function readDragId(id: unknown): SheetDragged | null {
  if (typeof id !== 'string') return null
  const section = /^section-(\d+)$/.exec(id)
  if (section) return { kind: 'section', section: Number(section[1]) }
  const chord = /^chord-(\d+)-(\d+)$/.exec(id)
  if (chord) return { kind: 'chord', section: Number(chord[1]), index: Number(chord[2]) }
  const end = /^end-(\d+)$/.exec(id)
  if (end) return { kind: 'end', section: Number(end[1]) }
  const key = /^key-(\d+)$/.exec(id)
  if (key) return { kind: 'key', index: Number(key[1]) }
  return null
}

export function landsOn(active: SheetDragged, over: SheetDragged): boolean {
  if (active.kind === 'section') return over.kind === 'section'
  return (
    (active.kind === 'chord' || active.kind === 'key') &&
    (over.kind === 'chord' || over.kind === 'end')
  )
}

const END = Number.MAX_SAFE_INTEGER

export function dropMove(
  activeId: unknown,
  overId: unknown,
):
  | { readonly kind: 'section'; readonly from: number; readonly to: number }
  | { readonly kind: 'chord'; readonly from: ChordPlace; readonly to: ChordPlace }
  | { readonly kind: 'key'; readonly key: number; readonly to: ChordPlace }
  | null {
  const active = readDragId(activeId)
  const over = readDragId(overId)
  if (!active || !over || !landsOn(active, over)) return null
  if (active.kind === 'section') {
    if (over.kind !== 'section' || active.section === over.section) return null
    return { kind: 'section', from: active.section, to: over.section }
  }
  if (over.kind !== 'chord' && over.kind !== 'end') return null
  const to = { section: over.section, index: over.kind === 'chord' ? over.index : END }
  if (active.kind === 'key') return { kind: 'key', key: active.index, to }
  if (active.kind !== 'chord') return null
  if (to.section === active.section && to.index === active.index) return null
  return { kind: 'chord', from: { section: active.section, index: active.index }, to }
}
