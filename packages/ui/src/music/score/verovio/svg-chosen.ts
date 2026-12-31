import type { Chosen } from '../selection'
import { glyphBox, numbers } from './svg-glyphs'

const placeOf = (element: Element) => {
  const [, staff = '', tick = ''] = element.id.split('-')
  return { staff, tick: Number(tick) }
}

function linesOf(staff: Element) {
  const paths = [...staff.children].filter((child) => child.tagName === 'path')
  const top = numbers(paths[0]?.getAttribute('d') ?? null)[1] ?? 0
  const bottom = numbers(paths.at(-1)?.getAttribute('d') ?? null)[1] ?? 0
  return { top, bottom, space: (bottom - top) / 4 || 180 }
}

const headY = (note: Element) =>
  numbers(note.querySelector(':scope > g.notehead > use')?.getAttribute('transform') ?? null)[1] ??
  0

function ledgersOf(note: Element): Element[] {
  const staff = note.closest('g.staff')
  if (!staff) return []
  const lines = linesOf(staff)
  const box = glyphBox(note.querySelector(':scope > g.notehead > use'), lines.space)
  if (!box) return []
  const y = headY(note)
  const near = lines.space / 4
  return [...staff.querySelectorAll(':scope > g.ledgerLines > path')].filter((dash) => {
    const [x1 = 0, at = 0, x2 = 0] = numbers(dash.getAttribute('d'))
    const under = Math.min(x1, x2) < box.right && Math.max(x1, x2) > box.left
    const out = at < lines.top ? at >= y - near : at > lines.bottom && at <= y + near
    return under && out
  })
}

function dotsOf(chord: Element, chosen: ReadonlySet<Element>): Element[] {
  const heads = [...chord.children]
    .filter((child) => child.classList.contains('note'))
    .map((note) => ({ note, y: headY(note) }))
  return [...chord.querySelectorAll(':scope > g.dots > ellipse')].filter((dot) => {
    const cy = Number(dot.getAttribute('cy'))
    const nearest = heads.slice().sort((a, b) => Math.abs(a.y - cy) - Math.abs(b.y - cy))[0]
    return nearest !== undefined && chosen.has(nearest.note)
  })
}

export function chosenParts(
  svg: Element,
  chosen: Chosen,
  keys: ReadonlySet<string> | null,
  { grace = false, tied }: { grace?: boolean; tied?: ReadonlySet<string> } = {},
): Element[] {
  const staves = chosen.staves
  const inChoice = (element: Element) => {
    const { staff, tick } = placeOf(element)
    return (
      tick >= chosen.from && tick < chosen.to && (!staves || staves.some((each) => each === staff))
    )
  }
  if (grace) {
    const graces = [...svg.querySelectorAll('g.note[id^="g-"]')].filter(inChoice)
    return [...graces, ...graces.flatMap(ledgersOf)]
  }
  const notes = [...svg.querySelectorAll('g.note[id^="n-"]')].filter(
    (note) =>
      !note.closest('g.layer.cue') &&
      (tied?.has(note.id) || (inChoice(note) && (!keys || keys.has(note.id)))),
  )
  const marked = new Set(notes)
  const chords = [
    ...new Set(
      notes.flatMap((note) =>
        note.parentElement?.classList.contains('chord') ? [note.parentElement] : [],
      ),
    ),
  ]
  const whole = chords.filter((chord) =>
    [...chord.children]
      .filter((child) => child.classList.contains('note'))
      .every((note) => marked.has(note)),
  )
  const rests = keys
    ? []
    : [...svg.querySelectorAll('g:is(.rest, .mRest)[id^="r-"]')].filter(inChoice)
  return [
    ...notes,
    ...whole,
    ...chords.filter((chord) => !whole.includes(chord)).flatMap((chord) => dotsOf(chord, marked)),
    ...rests,
    ...notes.flatMap(ledgersOf),
  ]
}
