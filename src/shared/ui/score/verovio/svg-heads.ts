import { isStaffId } from '@/shared/lib/notation'
import type { Column, Extent, Head, Rest } from '../layout'
import { glyphBox, numbers, union } from './svg-glyphs'

function dotsRight(note: Element): number | null {
  const group =
    note.querySelector(':scope > g.dots') ?? note.parentElement?.querySelector(':scope > g.dots')
  const ends = [...(group?.querySelectorAll('ellipse') ?? [])].map(
    (dot) => Number(dot.getAttribute('cx')) + Number(dot.getAttribute('rx')),
  )
  return ends.length > 0 ? Math.max(...ends) : null
}

function stemBox(group: Element | null): Extent | null {
  const path = group?.querySelector(':scope > g.stem > path')
  const [x1, y1, x2, y2] = numbers(path?.getAttribute('d') ?? null)
  if (x1 === undefined || y1 === undefined || x2 === undefined || y2 === undefined) return null
  return {
    left: Math.min(x1, x2),
    right: Math.max(x1, x2),
    top: Math.min(y1, y2),
    bottom: Math.max(y1, y2),
  }
}

export function headsOf(
  svg: SVGSVGElement,
  space: number,
  at: (box: Extent) => Extent,
): { heads: Head[]; columns: Column[]; rests: Rest[]; graces: Head[] } {
  const heads: Head[] = []
  const groups = new Map<string, Element>()
  for (const note of svg.querySelectorAll('g.note[id^="n-"]')) {
    const [, staff, tick, , index] = note.id.split('-')
    const head = glyphBox(note.querySelector(':scope > g.notehead > use'), space)
    if (!isStaffId(staff) || !head) continue
    const accid = union(
      [...note.querySelectorAll(':scope > g.accid use')].map((use) => glyphBox(use, space)),
    )
    const dots = dotsRight(note)
    const box = union([head, accid, dots === null ? null : { ...head, right: dots }])
    if (!box) continue
    const parent = note.parentElement
    const key = `${staff}-${tick}`
    if (!groups.has(key)) groups.set(key, parent?.classList.contains('chord') ? parent : note)
    heads.push({
      id: note.id,
      staff,
      tick: Number(tick),
      index: Number(index),
      ...at(box),
      ...(accid ? { accid: at(accid) } : {}),
    })
  }
  const columns = new Map<string, Column>()
  for (const head of heads) {
    const key = `${head.staff}-${head.tick}`
    const before = columns.get(key)
    if (!before) {
      const group = groups.get(key) ?? null
      const stem = stemBox(group)
      const placed = stem && at(stem)
      const beam = group?.closest('g.beam')?.id
      const beamed = group?.closest('g.beam') != null
      const beams = beamed || group?.querySelector('g.flag') != null
      const up = placed !== null && placed.top < head.top
      columns.set(key, {
        staff: head.staff,
        tick: head.tick,
        ...(union([head, placed]) ?? head),
        ...(placed
          ? {
              tip: {
                x: (placed.left + placed.right) / 2,
                y: up ? placed.top : placed.bottom,
                up,
                beams,
                beamed,
                ...(beam ? { beam } : {}),
              },
            }
          : {}),
      })
    } else columns.set(key, { ...before, ...(union([before, head]) ?? before) })
  }
  const rests: Rest[] = []
  for (const rest of svg.querySelectorAll('g:is(.rest, .mRest)[id^="r-"]')) {
    const [, staff, tick] = rest.id.split('-')
    const box = glyphBox(rest.querySelector('use'), space)
    if (isStaffId(staff) && box) rests.push({ staff, tick: Number(tick), ...at(box) })
  }
  const graces: Head[] = []
  for (const note of svg.querySelectorAll('g.note[id^="g-"]')) {
    const [, staff, tick, , index] = note.id.split('-')
    const head = glyphBox(note.querySelector(':scope > g.notehead > use'), space)
    if (!isStaffId(staff) || !head) continue
    graces.push({
      id: note.id,
      staff,
      tick: Number(tick),
      index: Number(index),
      ...at(head),
    })
  }
  return { heads, columns: [...columns.values()], rests, graces }
}
