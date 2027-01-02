import { FULL, glyphHref, numbers } from './svg-glyphs'

export const HALF_HEAD = 106

const OPEN_HEADS = /#E0A[023]-/

export function noteheadOf(note: Element) {
  const head = note.querySelector('g.notehead use')
  if (!head) return null
  const [x = 0, y = 0, scale = FULL] = numbers(head.getAttribute('transform'))
  const size = scale / FULL
  return { head, x: x + HALF_HEAD * size, y, size, open: OPEN_HEADS.test(glyphHref(head)) }
}
