import { expect, it } from 'vitest'
import { systemScore } from '@piano/music/notation'
import { asDocument, BAR, crotchets, music, note, onScreen, printed } from './testing/sample-score'
import { numbers } from './svg-glyphs'

const arrowFrom = (beat: number, until: number, page = false) =>
  music(
    8,
    crotchets(8, (at) => (at >= beat && at <= until ? { bracket: 'line-arrow' } : undefined)),
    {},
    (bar) => (page && bar === 4 ? { frameBreak: true } : {}),
  )

const headsPerLine = (roots: readonly ParentNode[]) =>
  roots.flatMap((root) =>
    [...root.querySelectorAll('g.bracketSpan')].map(
      (line) => line.querySelectorAll('polygon').length,
    ),
  )

it('points the arrow of a line only where the line ends, not at a system or page end', async () => {
  const systems = await printed(arrowFrom(12, 19), { systemBreaks: [4] })
  expect(headsPerLine(systems.map(asDocument))).toEqual([0, 1])
  const pages = await printed(arrowFrom(12, 19, true))
  expect(headsPerLine(pages.map(asDocument))).toEqual([0, 1])
})

it('points the arrow of a line only at its end when each system is drawn by itself', async () => {
  const score = arrowFrom(12, 19)
  const first = await onScreen(systemScore(score, 0, 4), { next: score.measures[4], fill: 900 })
  const second = await onScreen(systemScore(score, 4, 8), { fill: 900 })
  expect(headsPerLine([first.host, second.host])).toEqual([0, 1])
})

it('points the arrow of a line that ends before the next system starts another', async () => {
  const score = music(
    8,
    crotchets(8, (at) => (at === 15 || at === 14 ? undefined : { bracket: 'line-arrow' })),
  )
  expect(headsPerLine((await printed(score, { systemBreaks: [4] })).map(asDocument))).toEqual([
    1, 1,
  ])
  const first = await onScreen(systemScore(score, 0, 4), { next: score.measures[4], fill: 900 })
  expect(headsPerLine([first.host])).toEqual([1])
})

it('shares the lift of a tie between its two halves on either side of a system break', async () => {
  const tied = (y: number) =>
    music(
      8,
      Array.from({ length: 8 }, (_, bar) =>
        note(bar * 4, bar === 3 ? 8 : 4, {
          ...(bar === 3 && y ? { marks: { offset: { [`tie72-${BAR}-h`]: { x: 0, y } } } } : {}),
        }),
      ).filter((_, bar) => bar !== 4),
    )
  const endsOf = async (y: number) =>
    (await printed(tied(y), { systemBreaks: [4] })).flatMap((page) =>
      [...asDocument(page).querySelectorAll('g.tie path')].map((half) => {
        const curve = numbers(half.getAttribute('d'))
        return [curve[1] ?? 0, curve[7] ?? 0]
      }),
    )
  const [flat, lifted] = [await endsOf(0), await endsOf(6)]
  const halfSpace = (7 * 100) / 4 / 2
  const raised = lifted.map((ends, half) =>
    ends.map((end, side) => Math.round(((flat[half]?.[side] ?? 0) - end) / halfSpace)),
  )
  expect(raised).toEqual([
    [6, 3],
    [3, 0],
  ])
})
