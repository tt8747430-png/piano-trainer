import { writtenNotes } from './written-notes'
import { HALF_HEAD, noteheadOf } from './svg-notehead'
import { SVG } from './svg-namespace'
import { keySignature, letterIndex, signatureKey, type Key } from '@piano/music'
import type { Score } from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'

const HALF_HEIGHT = 92
const HOLLOW = 0.62
const SOL = 4

type Point = readonly [number, number]

const DEGREE_SHAPES: Readonly<Record<number, readonly Point[] | 'dome' | 'cone'>> = {
  0: [
    [-1, 1],
    [1, 1],
    [0, -1],
  ],
  1: 'dome',
  2: [
    [-1, 0],
    [0, -1],
    [1, 0],
    [0, 1],
  ],
  3: [
    [-1, 1],
    [1, -1],
    [1, 1],
  ],
  5: [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ],
  6: 'cone',
}

function outline(degree: number, x: number, y: number, scale: number): string {
  const w = HALF_HEAD * scale
  const h = HALF_HEIGHT * scale
  const shape = DEGREE_SHAPES[degree]
  if (shape === 'dome') return `M${x - w} ${y + h}A${w} ${2 * h} 0 0 1 ${x + w} ${y + h}Z`
  if (shape === 'cone')
    return `M${x - w} ${y - h * 0.4}Q${x} ${y - h * 2} ${x + w} ${y - h * 0.4}L${x} ${y + h}Z`
  if (!shape) return ''
  return `M${shape.map(([dx, dy]) => `${x + dx * w} ${y + dy * h}`).join('L')}Z`
}

const doLetter = (key: Key): number =>
  letterIndex(signatureKey(keySignature(key), false).tonic.letter)

function degrees(score: Score): Map<string, number> {
  let key = score.key
  const tonics = new Map(
    score.measures.map((measure) => {
      key = measure.key ?? key
      return [measure, doLetter(key)] as const
    }),
  )
  return new Map(
    writtenNotes(score).map(({ id, written, measure }) => [
      id,
      (letterIndex(written.spelled.letter) - (tonics.get(measure) ?? 0) + 7) % 7,
    ]),
  )
}

export function shapeHeads(svg: SVGSVGElement, score: Score) {
  const shapes = degrees(score)
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const degree = shapes.get(note.id)
    const found = noteheadOf(note)
    if (degree === undefined || degree === SOL || !found) continue
    const { head, x: centre, y, open } = found
    const path = svg.ownerDocument.createElementNS(SVG, 'path')
    path.setAttribute('class', 'note-shape')
    path.setAttribute('fill-rule', 'evenodd')
    path.setAttribute(
      'd',
      open
        ? outline(degree, centre, y, 1) + outline(degree, centre, y, HOLLOW)
        : outline(degree, centre, y, 1),
    )
    head.after(path)
    head.parentElement?.classList.add('has-shape')
  }
}
