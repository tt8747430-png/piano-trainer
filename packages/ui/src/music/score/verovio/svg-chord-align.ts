import { HEAD_SPACES } from './svg-glyphs'
import type { ChordAlign } from '@piano/music/notation'
import { lineGap, stavesIn } from './svg-staves'

export function alignChordSymbols(svg: SVGSVGElement, align: ChordAlign | undefined) {
  if (align === undefined || align === 'left') return
  const [top] = stavesIn(svg)
  const head = top ? lineGap(top) * HEAD_SPACES : 0
  if (head <= 0) return
  for (const text of svg.querySelectorAll('g.harm > text')) {
    const x = Number(text.getAttribute('x'))
    if (!Number.isFinite(x)) continue
    text.setAttribute('text-anchor', align === 'center' ? 'middle' : 'end')
    text.setAttribute('x', String(Math.round(x + (align === 'center' ? head / 2 : head))))
  }
}
