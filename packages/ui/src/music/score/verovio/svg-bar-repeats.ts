import { linesOf, stavesIn } from './svg-staves'

const topLines = (measure: Element | null) => linesOf(...stavesIn(measure).slice(0, 1))

export function centreFourBarRepeats(svg: SVGSVGElement) {
  for (const sign of svg.querySelectorAll('g.multiRpt')) {
    const measure = sign.closest('g.measure')
    const index = Number(measure?.id.replace(/^m-/, ''))
    if (!measure || Number.isNaN(index)) continue
    const first = topLines(measure)
    const middle = topLines(svg.querySelector(`[id="m-${index + 2}"]`))
    if (!first || middle?.top !== first.top) continue
    sign.setAttribute('transform', `translate(${middle.left - (first.left + first.right) / 2} 0)`)
  }
}
