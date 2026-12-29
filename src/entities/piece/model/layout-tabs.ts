import type { LayoutRef } from './song-layouts'
import type { SongLayouts } from './types'

export function openTabs(
  saved: readonly string[],
  refs: readonly LayoutRef[],
  shown: LayoutRef,
): readonly LayoutRef[] {
  const kept = saved.flatMap((id) => refs.find((ref) => ref === id) ?? [])
  const open = kept.length > 0 ? kept : refs.slice(0, 1)
  return open.includes(shown) ? open : [...open, shown]
}

export const layoutStillThere = (layouts: SongLayouts | undefined, ref: LayoutRef): LayoutRef =>
  ref.startsWith('custom:') && !layouts?.custom?.some(({ id }) => ref === `custom:${id}`)
    ? 'score'
    : ref

export const withTab = (
  saved: readonly string[],
  shown: LayoutRef,
  opened: LayoutRef,
): readonly string[] => [...new Set([...saved, shown, opened])]

export function shownAfterClosing(
  open: readonly LayoutRef[],
  closed: LayoutRef,
  shown: LayoutRef,
): LayoutRef {
  if (closed !== shown) return shown
  const at = open.indexOf(closed)
  return open[at + 1] ?? open[at - 1] ?? shown
}

export function movedTab(
  open: readonly LayoutRef[],
  moved: LayoutRef,
  place: number,
): readonly LayoutRef[] {
  const rest = open.filter((ref) => ref !== moved)
  return [...rest.slice(0, place), moved, ...rest.slice(place)]
}
