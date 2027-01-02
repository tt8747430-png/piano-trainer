import { describe, expect, it } from 'vitest'
import { midi, type NoteMarks } from '@piano/music'
import { systemScore } from '@piano/music/notation'
import {
  asDocument,
  BAR,
  BEAT,
  crotchets,
  music,
  note,
  onScreen,
  printed,
} from './testing/sample-score'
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

describe('a line over a page break that nobody set', () => {
  const BARS = 120
  const pagesOf = async (marks: NoteMarks) =>
    (
      await printed(
        music(
          BARS,
          crotchets(BARS, () => marks),
        ),
      )
    ).map(asDocument)
  const perPage = (pages: readonly Document[], drawn: string) =>
    pages.map((page) => page.querySelectorAll(`g.bracketSpan ${drawn}`).length)

  it('has its arrow on the last page only', async () => {
    const heads = perPage(await pagesOf({ bracket: 'line-arrow' }), 'polygon')
    expect(heads.length).toBeGreaterThan(1)
    expect(heads).toEqual(heads.map((_, page) => (page === heads.length - 1 ? 1 : 0)))
  })

  it.each([
    ['start', {}],
    ['end', { lineWordsAt: 'end' }],
  ] as const)('has its words once, at the %s', async (at, placed) => {
    const words = perPage(
      await pagesOf({ bracket: 'line', lineWords: 'simile', ...placed }),
      'text',
    )
    const shown = at === 'start' ? 0 : words.length - 1
    expect(words).toEqual(words.map((_, page) => (page === shown ? 1 : 0)))
  })

  it('goes on widening from one page to the next', async () => {
    const pages = await pagesOf({ bracket: 'line-widening' })
    const opensAt = pages.map((page) => {
      const d = page.querySelector('g.bracketSpan path')?.getAttribute('d') ?? null
      const ends = numbers(d)
      return (ends[7] ?? 0) - (ends[1] ?? 0)
    })
    expect(opensAt[0]).toBe(0)
    expect(opensAt[1]).toBeGreaterThan(0)
  })
})

it('keeps a tie between the staves on its note when the page turns under it', async () => {
  const BARS = 60
  const low = { midi: midi(48), hand: 'lh', spelled: { letter: 'C', accidental: 0 } } as const
  const notes = Array.from({ length: BARS }, (_, bar) => [
    note(bar * 4, 3, { midi: midi(60) }),
    note(bar * 4, 3, low),
    note(bar * 4 + 3, 1, { ...low, midi: midi(60) }),
  ]).flat()
  const [, second] = (await printed(music(BARS, notes))).map(asDocument)
  const turned = Number(second?.querySelector('g.measure')?.id.slice(2))
  const from = turned * BAR - BEAT
  const tie = {
    kind: 'tie',
    hand: 'lh',
    from,
    to: turned * BAR,
    endsOn: 'above',
    pitch: midi(60),
  } as const
  const halves = (await printed(music(BARS, notes, { spans: [tie] })))
    .map(asDocument)
    .flatMap((page) => [...page.querySelectorAll('g.tie path')])
  expect(halves).toHaveLength(2)
  for (const half of halves) {
    const curve = numbers(half.getAttribute('d'))
    expect(Math.abs((curve[7] ?? 0) - (curve[1] ?? 0))).toBeLessThan(200)
  }
})

it('names a later line by the instrument it has changed to', async () => {
  const score = music(
    4,
    Array.from({ length: 16 }, (_, beat) => note(beat, 1, { hand: 'staff', staff: 0 })),
    { staves: [{ clef: 'treble' }], piano: false },
  )
  const changed = {
    ...score,
    measures: score.measures.map((measure, bar) =>
      bar === 1
        ? {
            ...measure,
            labels: [{ staff: 'staff0', tick: BAR, text: 'Piccolo', kind: 'instrument' }] as const,
          }
        : measure,
    ),
  }
  const { host } = await onScreen(systemScore(changed, 2, 4), {
    fill: 500,
    labels: { staff0: { text: 'Fl.', short: 'Fl.' } },
  })
  expect(host.querySelector('g.label text')?.textContent.trim()).toBe('Piccolo')
})
