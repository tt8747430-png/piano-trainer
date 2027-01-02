import { expect, it } from 'vitest'
import { numbers } from './svg-glyphs'
import { drawMidBarlines } from './svg-mid-barlines'
import { linesOf, stavesIn } from './svg-staves'
import { BEAT, crotchets, leftHand, music, onScreen } from './testing/sample-score'
import { engraveMei } from './toolkit'

const HALF = '<note pname="c" oct="4" dur="2"/>'
const WHOLE = '<note pname="c" oct="3" dur="1"/>'
const lined = (form: string) => `${HALF}<barLine xml:id="mb-0-0-1" form="${form}"/>${HALF}`

const mei = (form: string) =>
  `<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><music><body><mdiv><score><scoreDef meter.count="4" meter.unit="4"><staffGrp symbol="brace" bar.thru="true"><staffDef n="1" lines="5" clef.shape="G" clef.line="2"/><staffDef n="2" lines="5" clef.shape="F" clef.line="4"/></staffGrp></scoreDef><section><measure xml:id="m-0" n="1"><staff n="1"><layer n="1">${lined(form)}</layer></staff><staff n="2"><layer n="1">${WHOLE}</layer></staff></measure></section></score></mdiv></body></music></mei>`

const pathsOf = (line: Element | null | undefined) =>
  [...(line?.querySelectorAll('path') ?? [])].map((path) => numbers(path.getAttribute('d')))

it.each([
  ['dbl', 2],
  ['dashed', 1],
  ['heavy', 1],
])('runs a %s barline through both staves, as the bar’s own barline does', async (form, count) => {
  const [svg = ''] = await engraveMei(mei(form), { scale: 1 })
  const sheet = document.createElement('div')
  sheet.innerHTML = svg
  const element = sheet.querySelector('svg')
  if (!element) throw new Error('no svg')
  drawMidBarlines(element)
  const end = pathsOf(element.querySelector('g.measure > g.barLine:not([id^="bm-"])'))
  const top = Math.min(...end.map(([, from = 0]) => from))
  const bottom = Math.max(...end.map(([, , , to = 0]) => to))
  const lines = pathsOf(element.querySelector('#bm-0-barline'))
  expect(lines.map(([, from, , to]) => [from, to])).toEqual(
    Array.from({ length: count }, () => [top, bottom]),
  )
})

it.each(['tick', 'short'] as const)(
  'draws a %s barline inside a bar as long as one at its end, on each staff',
  async (barline) => {
    const score = music(2, [...crotchets(2), ...leftHand(2)], {}, (bar) =>
      bar === 0 ? { midBarlines: [{ at: 2 * BEAT, barline }] } : { barline },
    )
    const { host } = await onScreen(score)
    const reaches = (line: string, measure: string) => {
      const staves = stavesIn(host.querySelector(measure)).flatMap((staff) => linesOf(staff) ?? [])
      return pathsOf(host.querySelector(`${measure} > ${line}`)).map(
        ([, from = 0, , to = 0], at) => [
          from - (staves[at]?.top ?? 0),
          to - (staves[at]?.top ?? 0),
        ],
      )
    }
    const inside = reaches('#bm-0-barline', '#m-0')
    expect(inside).toHaveLength(2)
    expect(reaches('g.barLine', '#m-1')).toEqual(inside)
  },
)
