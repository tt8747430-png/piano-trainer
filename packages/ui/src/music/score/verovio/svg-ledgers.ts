import { glyphBox, numbers } from './svg-glyphs'
import { linesOf, spaceOf, stavesIn } from './svg-staves'

const headOf = (note: Element) => note.querySelector(':scope > g.notehead > use')

export const headY = (note: Element): number =>
  numbers(headOf(note)?.getAttribute('transform') ?? null)[1] ?? 0

function staffUnder(note: Element, y: number) {
  const staves = [...stavesIn(note.closest('g.measure')), note.closest('g.staff, g.oStaff')]
  const away = (lines: { readonly top: number; readonly bottom: number }) =>
    Math.max(lines.top - y, y - lines.bottom, 0)
  return staves
    .flatMap((staff) => {
      const lines = staff && linesOf(staff)
      return lines ? [{ staff, lines }] : []
    })
    .toSorted((a, b) => away(a.lines) - away(b.lines))
    .map(({ staff, lines }) => ({ staff, lines, space: spaceOf(staff) }))
}

export function ledgersOf(note: Element): Element[] {
  const box = glyphBox(headOf(note))
  if (!box) return []
  const y = headY(note)
  for (const { staff, lines, space } of staffUnder(note, y)) {
    const near = space / 4
    const dashes = [...staff.querySelectorAll(':scope > g.ledgerLines > path')].filter((dash) => {
      const [x1 = 0, at = 0, x2 = 0] = numbers(dash.getAttribute('d'))
      const under = Math.min(x1, x2) < box.right && Math.max(x1, x2) > box.left
      const out = at < lines.top ? at >= y - near : at > lines.bottom && at <= y + near
      return under && out
    })
    const reached = dashes.some((dash) => {
      const [, at = 0] = numbers(dash.getAttribute('d'))
      return Math.abs(at - y) <= space / 2 + near
    })
    if (reached) return dashes
  }
  return []
}
