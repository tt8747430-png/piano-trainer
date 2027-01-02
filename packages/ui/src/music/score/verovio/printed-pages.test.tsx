import { describe, expect, it } from 'vitest'
import { withInsertedPage, type TimedMusic } from '@piano/music/notation'
import {
  asDocument,
  BEAT,
  crotchets,
  leftHand,
  music,
  note,
  PAGE,
  printed,
} from './testing/sample-score'
import { lowestStaffLine } from './balance'

const systemsOf = (pages: readonly string[]) =>
  pages.flatMap((page) => [...asDocument(page).querySelectorAll('g.system')])

const barsIn = (system: Element) => system.querySelectorAll('g.measure').length

it('sets each movement under the one before it on the same page', async () => {
  const movement = music(4, crotchets(4))
  const [first] = await printed(movement)
  const [two] = await printed(movement, {}, first)
  const [three = ''] = await printed(movement, {}, two)
  const offsets = [...asDocument(three).querySelectorAll('g.joined')].map((joined) =>
    Number(/, (\d+)/.exec(joined.getAttribute('transform') ?? '')?.[1]),
  )
  const [second = 0, third = 0] = offsets
  expect(offsets).toHaveLength(2)
  expect(third).toBeCloseTo(2 * second, -2)
})

it('draws the held pedal at the start of a system that Verovio broke', async () => {
  const bars = 12
  const held = music(bars, [...crotchets(bars), ...leftHand(bars)], {
    pedal: [{ tick: 0, kind: 'down' }],
  })
  const systems = systemsOf(await printed(held, { style: { pedalLook: 'line' } }))
  expect(systems.length).toBeGreaterThan(1)
  for (const system of systems)
    expect(system.querySelectorAll('g.pedal path').length).toBeGreaterThan(0)
})

it.each(['invisible', 'dotted'] as const)(
  'counts a bar that ends with an %s barline among the bars of its system',
  async (barline) => {
    const score = music(12, crotchets(12), {}, (bar): Partial<TimedMusic['bars'][number]> =>
      bar === 1 || bar === 4 ? { barline } : {},
    )
    const systems = systemsOf(await printed(score, { page: { barsPerSystem: 4 } }))
    expect(systems.map(barsIn)).toEqual([4, 4, 4])
  },
)

it('draws a slur, a hairpin and an octave line on both sides of a page break', async () => {
  const beats = [12, 19] as const
  const notes = Array.from({ length: 32 }, (_, beat) =>
    note(beat, 1, beat >= beats[0] && beat <= beats[1] ? { marks: { octave: '8va' } } : {}, beat),
  )
  const across = { hand: 'rh', from: beats[0] * BEAT, to: beats[1] * BEAT } as const
  const score = music(
    8,
    notes,
    {
      spans: [
        { kind: 'slur', ...across },
        { kind: 'hairpin', form: 'cresc', ...across },
      ],
    },
    (bar) => (bar === 4 ? { frameBreak: true } : {}),
  )
  const pages = await printed(score)
  expect(pages).toHaveLength(2)
  for (const page of pages)
    expect(
      ['slur', 'hairpin', 'octave'].map(
        (line) =>
          asDocument(page).querySelectorAll(`g.${line} path, g.${line} polyline`).length > 0,
      ),
    ).toEqual([true, true, true])
})

it('moves the systems that no longer fit under a joined movement to the next page', async () => {
  const [above = ''] = await printed(music(4, crotchets(4)))
  const movement = (pushed: number) =>
    music(40, crotchets(40), {}, (bar) => (bar === pushed ? { systemRoom: 60 } : {}))
  const [plain = ''] = await printed(movement(-1), {}, above)
  const second = asDocument(plain).querySelectorAll('g.joined g.system')[1]
  const pushed = Number(second?.querySelector('g.measure')?.id.slice(2))
  const [joined = ''] = await printed(movement(pushed), {}, above)
  const printable = (PAGE.height - PAGE.margins.top - PAGE.margins.bottom) * 100
  expect(joined).toContain(`id="m-${pushed}"`)
  expect(lowestStaffLine(joined)).toBeLessThanOrEqual(printable)
})

describe('a later movement', () => {
  const wordsOf = (page: string) =>
    [...asDocument(page).querySelectorAll(':is(g.pgHead, g.pgFoot) tspan.text > tspan')].map(
      (text) => text.textContent,
    )
  const movement = music(40, crotchets(40))
  const opening = { title: '', subtitles: ['II. Andante'], firstPage: 2 }

  it('opens with its own title on a page numbered as the ones before it', async () => {
    const [first = '', second = ''] = await printed(movement, opening)
    expect(wordsOf(first)).toEqual(expect.arrayContaining(['II. Andante', '2']))
    expect(wordsOf(second)).toEqual(['3'])
  })

  it('takes the templates of its own pages, not those of the first movement', async () => {
    const pages = withInsertedPage(undefined, 1)
    const hasMusic = (page: string) => asDocument(page).querySelector('g.measure') !== null
    expect((await printed(movement, { ...opening, pages })).map(hasMusic)).not.toContain(false)
    const own = await printed(movement, { ...opening, pages: withInsertedPage(undefined, 2) })
    expect(own.map(hasMusic).slice(0, 2)).toEqual([false, true])
  })

  it('has no second page number where it starts under the movement before it', async () => {
    const [above = ''] = await printed(music(4, crotchets(4)))
    const [joined = '', next = ''] = await printed(movement, opening, above)
    const under = asDocument(joined).querySelector('g.joined')
    expect(under?.textContent).toContain('II. Andante')
    expect(under?.querySelector('g.pgFoot')).toBeNull()
    expect(wordsOf(next)).toEqual(['2'])
  })
})
