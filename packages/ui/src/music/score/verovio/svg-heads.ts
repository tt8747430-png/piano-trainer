import { isStaffId, voiceOfLayer } from '@piano/music/notation'
import type { Column, Extent, Head, HiddenRest, Rest } from '../layout'
import { glyphBox, numbers, union } from './svg-glyphs'

function dotsRight(note: Element): number | null {
  const group =
    note.querySelector(':scope > g.dots') ?? note.parentElement?.querySelector(':scope > g.dots')
  const ends = [...(group?.querySelectorAll('ellipse') ?? [])].map(
    (dot) => Number(dot.getAttribute('cx')) + Number(dot.getAttribute('rx')),
  )
  return ends.length > 0 ? Math.max(...ends) : null
}

export function stemBox(group: Element | null): Extent | null {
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
  at: (box: Extent) => Extent,
): {
  heads: Head[]
  columns: Column[]
  rests: Rest[]
  hiddenRests: HiddenRest[]
  graces: Head[]
} {
  const heads: Head[] = []
  const groups = new Map<string, Element>()
  for (const note of svg.querySelectorAll('g.note[id^="n-"]')) {
    const [, staff, tick, layer, index] = note.id.split('-')
    const voice = voiceOfLayer(layer)
    const head = glyphBox(note.querySelector(':scope > g.notehead > use'))
    if (!isStaffId(staff) || !voice || !head || note.closest('g.layer.cue')) continue
    const accid = union(
      [...note.querySelectorAll(':scope > g.accid use')].map((use) => glyphBox(use)),
    )
    const dots = dotsRight(note)
    const box = union([head, accid, dots === null ? null : { ...head, right: dots }])
    if (!box) continue
    const parent = note.parentElement
    const key = `${staff}-${tick}-${voice}`
    if (!groups.has(key)) groups.set(key, parent?.classList.contains('chord') ? parent : note)
    heads.push({
      id: note.id,
      staff,
      tick: Number(tick),
      index: Number(index),
      voice,
      ...at(box),
      ...(accid ? { accid: at(accid) } : {}),
    })
  }
  const chords = new Map<string, Head[]>()
  for (const head of heads) {
    const key = `${head.staff}-${head.tick}-${head.voice}`
    chords.set(key, [...(chords.get(key) ?? []), head])
  }
  const columns = [...chords].flatMap(([key, chord]): Column[] => {
    const [first] = chord
    const notes = union(chord)
    if (!first || !notes) return []
    const { staff, tick, voice } = first
    const group = groups.get(key) ?? null
    const stem = stemBox(group)
    if (!stem) return [{ staff, tick, voice, ...notes }]
    const placed = at(stem)
    const beam = group?.closest('g.beam')
    const up = notes.top - placed.top > placed.bottom - notes.bottom
    return [
      {
        staff,
        tick,
        voice,
        ...(union([notes, placed]) ?? notes),
        tip: {
          x: (placed.left + placed.right) / 2,
          y: up ? placed.top : placed.bottom,
          up,
          beams: beam != null || group?.querySelector('g.flag') != null,
          beamed: beam != null,
          ...(beam?.id ? { beam: beam.id } : {}),
        },
      },
    ]
  })
  const rests: Rest[] = []
  for (const rest of svg.querySelectorAll('g:is(.rest, .mRest)[id^="r-"]')) {
    const [, staff, tick, layer] = rest.id.split('-')
    const voice = voiceOfLayer(layer)
    const box = glyphBox(rest.querySelector('use'))
    if (isStaffId(staff) && voice && box)
      rests.push({
        staff,
        tick: Number(tick),
        voice,
        ...(rest.classList.contains('mRest') ? { centred: true } : {}),
        ...at(box),
      })
  }
  const hiddenRests: HiddenRest[] = []
  for (const rest of svg.querySelectorAll('g.rest[id^="h-"], g.space[id^="r-"]')) {
    const [, staff, tick, layer] = rest.id.split('-')
    const voice = voiceOfLayer(layer)
    if (isStaffId(staff) && voice) hiddenRests.push({ staff, tick: Number(tick), voice })
  }
  const graces: Head[] = []
  for (const note of svg.querySelectorAll('g.note[id^="g-"]')) {
    const [, staff, tick, layer, index] = note.id.split('-')
    const voice = voiceOfLayer(layer)
    const head = glyphBox(note.querySelector(':scope > g.notehead > use'))
    if (!isStaffId(staff) || !voice || !head) continue
    graces.push({
      id: note.id,
      staff,
      tick: Number(tick),
      index: Number(index),
      voice,
      ...at(head),
    })
  }
  return { heads, columns, rests, hiddenRests, graces }
}
