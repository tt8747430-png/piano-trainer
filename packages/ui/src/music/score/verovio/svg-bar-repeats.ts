import { numbers } from './svg-glyphs'

const staffLine = (measure: Element | null) =>
  numbers(measure?.querySelector('g.staff > path')?.getAttribute('d') ?? null)

export function centreFourBarRepeats(svg: SVGSVGElement) {
  for (const sign of svg.querySelectorAll('g.multiRpt')) {
    const measure = sign.closest('g.measure')
    const index = Number(measure?.id.replace(/^m-/, ''))
    if (!measure || Number.isNaN(index)) continue
    const [left, top, right] = staffLine(measure)
    const [middle, middleTop] = staffLine(svg.querySelector(`[id="m-${index + 2}"]`))
    if (left === undefined || right === undefined || middle === undefined || middleTop !== top)
      continue
    sign.setAttribute('transform', `translate(${middle - (left + right) / 2} 0)`)
  }
}
