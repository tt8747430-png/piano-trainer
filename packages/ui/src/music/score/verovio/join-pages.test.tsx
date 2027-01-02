import { describe, expect, it } from 'vitest'
import { joinPages, roomBelow } from './join-pages'
import { engraveMei } from './toolkit'
import { glyphHref } from './svg-glyphs'

const bars = (count: number, pitch: string) =>
  Array.from(
    { length: count },
    (_, at) =>
      `<measure n="${at + 1}"><staff n="1"><layer n="1"><note pname="${pitch}" oct="5" dur="1"/></layer></staff></measure>`,
  ).join('')

const mei = (count: number, pitch: string, foot: string) =>
  `<?xml version="1.0"?><mei xmlns="http://www.music-encoding.org/ns/mei" meiversion="5.0"><music><body><mdiv><score><scoreDef meter.count="4" meter.unit="4"><pgFoot><rend>${foot}</rend></pgFoot><staffGrp><staffDef n="1" lines="5" clef.shape="G" clef.line="2"/></staffGrp></scoreDef><section>${bars(count, pitch)}</section></score></mdiv></body></music></mei>`

const page = async (count: number, pitch: string, foot: string) => {
  const [svg = ''] = await engraveMei(mei(count, pitch, foot), { scale: 100 })
  return svg
}

const systems = (svg: string) =>
  new DOMParser().parseFromString(svg, 'image/svg+xml').querySelectorAll('g.system').length

describe('a movement that starts on the page where the last one ends', () => {
  it('measures the room left under the last staff', async () => {
    const above = await page(4, 'c', 'one')
    const room = roomBelow(above, 100_000, 2000)
    expect(room.used).toBeGreaterThan(2000)
    expect(room.free).toBe(100_000 - room.used)
    expect(roomBelow(above, room.used - 1, 2000).free).toBe(0)
  })

  it('sets the next page under the last system, with its glyphs and without its footer', async () => {
    const above = await page(4, 'c', 'one')
    const below = await page(4, 'g', 'two')
    const joined = joinPages(above, below, 5000)
    const element = new DOMParser().parseFromString(joined, 'image/svg+xml')
    expect(systems(joined)).toBe(systems(above) + systems(below))
    expect(element.querySelector('g.joined')?.getAttribute('transform')).toBe('translate(0, 5000)')
    expect(element.querySelectorAll('g.joined g.pgFoot')).toHaveLength(0)
    expect(element.querySelectorAll('g.joined tspan.num')).toHaveLength(0)
    for (const use of element.querySelectorAll('use')) {
      const target = glyphHref(use).slice(1)
      expect(element.getElementById(target)).not.toBeNull()
    }
  })
})

it('keeps the fonts of both movements, each once', async () => {
  const drawn = await page(1, 'c', 'one')
  const withFaces = (...faces: string[]) =>
    drawn.replace(/<svg[^>]*>/, (root) => root + faces.map((f) => `<style>${f}</style>`).join(''))
  const joined = joinPages(withFaces('LATIN'), withFaces('LATIN CYRILLIC'), 5000)
  const again = joinPages(withFaces('LATIN'), withFaces('LATIN'), 5000)
  expect(joined).toContain('CYRILLIC')
  expect(again.match(/LATIN/g)).toHaveLength(1)
})
