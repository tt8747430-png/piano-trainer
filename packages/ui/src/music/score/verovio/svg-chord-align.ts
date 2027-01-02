import { HEAD_SPACES } from './svg-glyphs'
import type { ChordAlign } from '@piano/music/notation'
import { numberBoxes } from './svg-bar-numbers'
import { boxOf } from './svg-marks'
import { lineGap, stavesIn } from './svg-staves'

const OVER_STAFF = 'g.harm[id^="harm-"]'
const OVER_STAFF_TEXT = `${OVER_STAFF} > text`

function raiseOverNumbers(system: Element) {
  const numbers = numberBoxes(system)
  const chords = [...system.querySelectorAll(OVER_STAFF)].flatMap((harm) => boxOf(harm) ?? [])
  const rise = Math.max(
    0,
    ...chords.flatMap((chord) =>
      numbers
        .filter(
          (number) =>
            number.left < chord.right &&
            number.right > chord.left &&
            number.top < chord.bottom &&
            number.bottom > chord.top,
        )
        .map((number) => chord.bottom - number.top),
    ),
  )
  if (rise === 0) return
  for (const text of system.querySelectorAll(OVER_STAFF_TEXT))
    text.setAttribute('y', String(Math.round(Number(text.getAttribute('y')) - rise)))
}

export function alignChordSymbols(svg: SVGSVGElement, align: ChordAlign | undefined) {
  if (align === undefined || align === 'left') return
  const [top] = stavesIn(svg)
  const head = top ? lineGap(top) * HEAD_SPACES : 0
  if (head <= 0) return
  for (const text of svg.querySelectorAll(OVER_STAFF_TEXT)) {
    const x = Number(text.getAttribute('x'))
    if (!Number.isFinite(x)) continue
    text.setAttribute('text-anchor', align === 'center' ? 'middle' : 'end')
    text.setAttribute('x', String(Math.round(x + (align === 'center' ? head / 2 : head))))
  }
  for (const system of svg.querySelectorAll('g.system')) raiseOverNumbers(system)
}
