import { expect, it } from 'vitest'
import { midi, TICKS_PER_BEAT } from '@piano/music'
import { notate, scoreToMei } from '@piano/music/notation'
import { asDocument, crotchets, leftHand, music, PAGE } from './testing/sample-score'
import { engraveMei } from './toolkit'

const line = scoreToMei(
  notate({
    key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
    meter: '4/4',
    bars: [{ startTick: 0, beats: 4 }],
    notes: [
      {
        midi: midi(72),
        spelled: { letter: 'C', accidental: 0 },
        hand: 'rh',
        startTick: 0,
        durationTicks: 4 * TICKS_PER_BEAT,
      },
    ],
    chords: [],
  }),
)

it.each([342, 343, 779, 780])('keeps the last barline inside a line %i px wide', async (width) => {
  const [svg = ''] = await engraveMei(line, { width, scale: 1 })
  const host = document.createElement('div')
  host.innerHTML = svg
  document.body.append(host)
  const drawn = host.querySelector('svg')
  drawn?.setAttribute('width', String(drawn.viewBox.baseVal.width))
  const bars = [...host.querySelectorAll('g.barLine path')].map(
    (bar) => bar.getBoundingClientRect().right,
  )
  const left = host.getBoundingClientRect().left
  host.remove()
  expect(bars.length).toBeGreaterThan(0)
  expect(Math.max(...bars) - left).toBeGreaterThan(width - 4)
  expect(Math.max(...bars) - left).toBeLessThan(width - 0.5)
})

it.each([{ tall: true }, { natural: true }])(
  'engraves a line the same after a page drawn with %o',
  async (pass) => {
    const system = scoreToMei(music(3, [...crotchets(3), ...leftHand(3)]))
    const linesOf = async () => {
      const [svg = ''] = await engraveMei(system, { width: 1500, scale: 1 })
      return [...asDocument(svg).querySelectorAll('g.staff > path')].map((line) =>
        line.getAttribute('d'),
      )
    }
    const fresh = await linesOf()
    await engraveMei(system, { scale: 1, page: PAGE, ...pass })
    expect(await linesOf()).toEqual(fresh)
  },
)

const noteheadOf = async (font: 'Bravura' | 'Petaluma' | 'Leland') => {
  const [svg = ''] = await engraveMei(line, { scale: 1, font })
  const drawn = asDocument(svg)
  const used = drawn.querySelector('g.notehead use')?.getAttribute('href') ?? ''
  return drawn.querySelector(`${used} path`)?.getAttribute('d') ?? ''
}

it('draws each music font with noteheads of its own, and Bravura the same again after them', async () => {
  const bravura = await noteheadOf('Bravura')
  const petaluma = await noteheadOf('Petaluma')
  const leland = await noteheadOf('Leland')
  expect([bravura, petaluma, leland]).not.toContain('')
  expect(new Set([bravura, petaluma, leland]).size).toBe(3)
  expect(await noteheadOf('Bravura')).toBe(bravura)
})
