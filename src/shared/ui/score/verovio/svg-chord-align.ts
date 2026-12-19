import type { ChordAlign } from '@/shared/lib/notation'
import { staffSpace } from './svg-glyphs'

const BLACK_HEAD_SPACES = 1.18

export function alignChordSymbols(svg: SVGSVGElement, align: ChordAlign | undefined) {
  if (align === undefined || align === 'left') return
  const head = staffSpace(svg) * BLACK_HEAD_SPACES
  if (head <= 0) return
  for (const text of svg.querySelectorAll('g.harm > text')) {
    const x = Number(text.getAttribute('x'))
    if (!Number.isFinite(x)) continue
    text.setAttribute('text-anchor', align === 'center' ? 'middle' : 'end')
    text.setAttribute('x', String(Math.round(x + (align === 'center' ? head / 2 : head))))
  }
}
