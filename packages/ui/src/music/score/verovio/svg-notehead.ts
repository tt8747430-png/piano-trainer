import { numbers } from './svg-glyphs'

export const HALF_HEAD = 106

const OPEN_HEADS = /#E0A[023]-/

export function noteheadOf(note: Element) {
  const head = note.querySelector('g.notehead use')
  if (!head) return null
  const [x = 0, y = 0] = numbers(head.getAttribute('transform'))
  const glyph = head.getAttribute('xlink:href') ?? head.getAttribute('href') ?? ''
  return { head, x: x + HALF_HEAD, y, open: OPEN_HEADS.test(glyph) }
}
