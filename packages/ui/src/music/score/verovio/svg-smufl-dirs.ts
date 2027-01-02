import { svgElement } from './svg-namespace'
import { isSmuflName, SMUFL } from '../../smufl'
import { spaceOf } from './svg-staves'

const SPACES_PER_EM = 4
const UNITS_PER_EM = 1000
const PREFIX = 'smufl-'

export function drawSmuflDirs(svg: SVGSVGElement) {
  for (const dir of svg.querySelectorAll(`g.dir[class*="${PREFIX}"]`)) {
    const name = [...dir.classList].find((each) => each.startsWith(PREFIX))?.slice(PREFIX.length)
    const text = dir.querySelector('text')
    if (!name || !isSmuflName(name) || !text) continue
    const scale = (SPACES_PER_EM * spaceOf(dir)) / UNITS_PER_EM
    const x = Number(text.getAttribute('x'))
    const y = Number(text.getAttribute('y'))
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    text.replaceWith(
      svgElement(svg.ownerDocument, 'path', {
        d: SMUFL[name].d,
        fill: 'currentColor',
        transform: `translate(${x} ${y}) scale(${scale} ${-scale})`,
      }),
    )
  }
}
