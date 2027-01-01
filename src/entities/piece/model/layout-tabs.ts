import { castStaves, playersOf } from './players'
import { partRef, staffOfRef, type LaidOut, type LayoutRef } from './song-layouts'

export function openTabs(
  saved: readonly string[],
  refs: readonly LayoutRef[],
  shown: LayoutRef,
): readonly LayoutRef[] {
  const kept = saved.flatMap((id) => refs.find((ref) => ref === id) ?? [])
  const open = kept.length > 0 ? kept : refs.slice(0, 1)
  return open.includes(shown) ? open : [...open, shown]
}

function isThere(music: LaidOut, ref: LayoutRef): boolean {
  if (ref === 'score' || ref === 'closed' || ref === 'open') return true
  const only = staffOfRef(ref)
  if (only) return castStaves(music).includes(only.staff)
  return (
    playersOf(music).some(({ id }) => ref === partRef(id)) ||
    (music.layouts?.custom ?? []).some(({ id }) => ref === `custom:${id}`)
  )
}

export const layoutStillThere = (music: LaidOut, ref: LayoutRef): LayoutRef =>
  isThere(music, ref) ? ref : 'score'

export const besideStillThere = (
  music: LaidOut,
  beside: LayoutRef | undefined,
  shown: LayoutRef,
): LayoutRef | undefined =>
  beside !== undefined && beside !== shown && isThere(music, beside) ? beside : undefined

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
