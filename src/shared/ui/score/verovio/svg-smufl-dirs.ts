import { SMUFL } from '@/shared/ui/smufl'
import { staffSpace } from './svg-glyphs'

const SVG = 'http://www.w3.org/2000/svg'
const SPACES_PER_EM = 4
const UNITS_PER_EM = 1000
const PREFIX = 'smufl-'
const isSmuflName = (name: string): name is keyof typeof SMUFL => Object.hasOwn(SMUFL, name)

export function drawSmuflDirs(svg: SVGSVGElement) {
  const scale = (SPACES_PER_EM * staffSpace(svg)) / UNITS_PER_EM
  for (const dir of svg.querySelectorAll(`g.dir[class*="${PREFIX}"]`)) {
    const name = [...dir.classList].find((each) => each.startsWith(PREFIX))?.slice(PREFIX.length)
    const text = dir.querySelector('text')
    if (!name || !isSmuflName(name) || !text) continue
    const x = Number(text.getAttribute('x'))
    const y = Number(text.getAttribute('y'))
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue
    const path = svg.ownerDocument.createElementNS(SVG, 'path')
    path.setAttribute('d', SMUFL[name].d)
    path.setAttribute('fill', 'currentColor')
    path.setAttribute('transform', `translate(${x} ${y}) scale(${scale} ${-scale})`)
    text.replaceWith(path)
  }
}
