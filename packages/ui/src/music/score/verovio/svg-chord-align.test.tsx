import { describe, expect, it } from 'vitest'
import { alignChordSymbols } from './svg-chord-align'
import { boxOf } from './svg-marks'
import { asDocument, BAR, crotchets, music, printed } from './testing/sample-score'
import { engraveMei } from './toolkit'

const MEI = `<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><music><body><mdiv><score><scoreDef meter.count="4" meter.unit="4"><staffGrp><staffDef n="1" lines="5" clef.shape="G" clef.line="2"/></staffGrp></scoreDef><section><measure n="1"><staff n="1"><layer n="1"><note pname="c" oct="5" dur="1"/></layer></staff><harm xml:id="harm-0" staff="1" tstamp="1">Cmaj7</harm><harm xml:id="numeral-0" staff="1" tstamp="1" place="below">I</harm></measure></section></score></mdiv></body></music></mei>`

const drawn = async () => {
  const [svg = ''] = await engraveMei(MEI, { scale: 40 })
  const element = new DOMParser().parseFromString(svg, 'image/svg+xml').querySelector('svg')
  if (!element) throw new Error('no svg')
  return element
}

const chordText = (svg: SVGSVGElement) => svg.querySelector('#harm-0 > text')

describe('chord symbols aligned with their note, as Dorico offers', () => {
  it('leaves a left-aligned chord where it starts, at the notehead', async () => {
    const svg = await drawn()
    const x = chordText(svg)?.getAttribute('x')
    alignChordSymbols(svg, 'left')
    expect(chordText(svg)?.getAttribute('x')).toBe(x)
    expect(chordText(svg)?.getAttribute('text-anchor')).toBeNull()
  })

  it('centres a chord over the notehead and ends a right-aligned one at its far edge', async () => {
    const centred = await drawn()
    const right = await drawn()
    const x = Number(chordText(centred)?.getAttribute('x'))
    alignChordSymbols(centred, 'center')
    alignChordSymbols(right, 'right')
    expect(chordText(centred)?.getAttribute('text-anchor')).toBe('middle')
    expect(chordText(right)?.getAttribute('text-anchor')).toBe('end')
    const middle = Number(chordText(centred)?.getAttribute('x'))
    const end = Number(chordText(right)?.getAttribute('x'))
    expect(middle).toBeGreaterThan(x)
    expect(end - x).toBeCloseTo((middle - x) * 2, -1)
  })
})

it.each(['center', 'right'] as const)(
  'keeps the bar number under a chord symbol set %s',
  async (chordAlign) => {
    const chords = [0, 1, 2].map((bar) => ({ startTick: bar * BAR, symbol: 'F♯m7♭5' }))
    const [svg = ''] = await printed(music(3, crotchets(3), { chords }), {
      chordSymbols: true,
      page: { barNumbers: 'every' },
      style: { chordAlign },
    })
    const page = asDocument(svg)
    const boxes = (marks: string) =>
      [...page.querySelectorAll(marks)].flatMap((mark) => boxOf(mark) ?? [])
    const numbers = boxes('g.mNum')
    expect(numbers.length).toBeGreaterThan(1)
    for (const chord of boxes('g.harm'))
      for (const number of numbers.filter(
        ({ left, right }) => left < chord.right && right > chord.left,
      ))
        expect(chord.bottom).toBeLessThanOrEqual(number.top)
  },
)

it('leaves the numeral under the staff where it is', async () => {
  const svg = await drawn()
  const numeral = () => svg.querySelector('#numeral-0 > text')?.getAttribute('x')
  const before = numeral()
  alignChordSymbols(svg, 'right')
  expect(before).toBeTruthy()
  expect(numeral()).toBe(before)
})
