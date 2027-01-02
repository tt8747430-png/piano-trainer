import { expect, it } from 'vitest'
import type { NoteMarks } from '@piano/music'
import { elementsIn } from '../../../lib/elements'
import { edgesOf } from './svg-beams'
import { leftHand, music, note, onScreen } from './testing/sample-score'

async function beamOf(marks: NoteMarks) {
  const quavers = Array.from({ length: 4 }, (_, at) =>
    note(at / 2, 0.5, at === 0 ? { marks } : {}, at),
  )
  const { host } = await onScreen(music(1, [...quavers, ...leftHand(1)]))
  const lines = elementsIn(host, 'g.beam > polygon', SVGPolygonElement).map(edgesOf)
  return lines.map(([start, end]) => [start?.y ?? 0, end?.y ?? 0])
}

it('keeps the raised end of a feathered beam', async () => {
  const still = await beamOf({ feather: 'accel' })
  const raised = await beamOf({ feather: 'accel', offset: { beamHead: { x: 0, y: 4 } } })
  expect(raised).toHaveLength(3)
  expect(raised.map(([start = 0], at) => start - (still[at]?.[0] ?? 0))).toEqual([-360, -360, -360])
  expect(raised.map(([, end]) => end)).toEqual(still.map(([, end]) => end))
})
