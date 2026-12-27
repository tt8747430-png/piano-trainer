import { keySignature, letterIndex, signatureKey, type Key } from '@piano/music'
import { layerNumber, noteId, type Score } from '@piano/music/notation'
import { elementsIn } from '../../../lib/elements'

const SVG = 'http://www.w3.org/2000/svg'
const HALF_WIDTH = 106
const HALF_HEIGHT = 92
const OPEN_HEADS = /#E0A[023]-/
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
  const w = HALF_WIDTH * scale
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
  const found = new Map<string, number>()
  let key = score.key
  for (const measure of score.measures) {
    key = measure.key ?? key
    const tonic = doLetter(key)
    for (const staff of score.staves)
      for (const [v, voice] of (measure.staves[staff] ?? []).entries())
        for (const event of voice.events)
          if (event.kind === 'notes')
            event.notes.forEach((written, i) =>
              found.set(
                noteId(staff, event.tick, layerNumber(voice, v), i),
                (letterIndex(written.spelled.letter) - tonic + 7) % 7,
              ),
            )
  }
  return found
}

export function shapeHeads(svg: SVGSVGElement, score: Score) {
  const found = degrees(score)
  for (const note of elementsIn(svg, 'g.note[id^="n-"]', SVGGElement)) {
    const degree = found.get(note.id)
    const head = note.querySelector('g.notehead use')
    if (degree === undefined || degree === SOL || !head) continue
    const [x = 0, y = 0] = (head.getAttribute('transform')?.match(/-?\d+(?:\.\d+)?/g) ?? []).map(
      Number,
    )
    const open = OPEN_HEADS.test(head.getAttribute('xlink:href') ?? head.getAttribute('href') ?? '')
    const centre = x + HALF_WIDTH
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
  }
}
